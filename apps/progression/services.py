from django.utils import timezone
from .models import Achievement, PlayerAchievement, DailyMission, PlayerMission

class ProgressionService:
    @classmethod
    def ensure_daily_missions_for_user(cls, user):
        """Ensures the player has today's active daily missions assigned."""
        today = timezone.now().date()
        active_missions = DailyMission.objects.filter(is_active=True)[:4]
        created_missions = []
        for m in active_missions:
            pm, created = PlayerMission.objects.get_or_create(
                user=user,
                mission=m,
                assigned_date=today,
                defaults={'current_progress': 0, 'is_completed': False, 'is_claimed': False}
            )
            created_missions.append(pm)
        return created_missions

    @classmethod
    def evaluate_match_progression(cls, user, match, profile):
        """
        Checks all achievements and active daily missions following a match.
        Returns a list of newly unlocked achievements.
        """
        newly_unlocked = []
        today = timezone.now().date()
        cls.ensure_daily_missions_for_user(user)

        # 1. Evaluate Achievements
        unlocked_codes = set(
            PlayerAchievement.objects.filter(user=user).values_list('achievement__code', flat=True)
        )
        all_achievements = Achievement.objects.exclude(code__in=unlocked_codes)

        for ach in all_achievements:
            achieved = False
            req_type = ach.requirement_type
            req_val = ach.requirement_value

            if req_type == 'MATCHES_PLAYED' and profile.matches_played >= req_val:
                achieved = True
            elif req_type == 'MATCHES_WON' and profile.matches_won >= req_val:
                achieved = True
            elif req_type == 'COMBO_HITS' and (match.max_combo_p1 >= req_val or profile.highest_combo >= req_val):
                achieved = True
            elif req_type == 'PERFECT_ROUNDS' and profile.perfect_rounds >= req_val:
                achieved = True
            elif req_type == 'TOTAL_DAMAGE' and profile.total_damage_dealt >= req_val:
                achieved = True
            elif req_type == 'FLAWLESS_VICTORIES' and match.is_flawless:
                achieved = True
            elif req_type == 'LEVEL_REACHED' and profile.level >= req_val:
                achieved = True
            elif req_type == 'ELO_REACHED' and profile.elo_rating >= req_val:
                achieved = True

            if achieved:
                pa = PlayerAchievement.objects.create(user=user, achievement=ach)
                profile.add_xp(ach.xp_reward)
                profile.fight_credits += ach.credits_reward
                profile.save()
                newly_unlocked.append({
                    'code': ach.code,
                    'name': ach.name,
                    'description': ach.description,
                    'xp': ach.xp_reward,
                    'credits': ach.credits_reward,
                })

        # 2. Update Active Daily Missions
        active_player_missions = PlayerMission.objects.filter(
            user=user,
            assigned_date=today,
            is_completed=False
        ).select_related('mission')

        for pm in active_player_missions:
            m_type = pm.mission.mission_type
            target = pm.mission.target_value
            delta = 0

            if m_type == 'PLAY_MATCHES':
                delta = 1
            elif m_type == 'WIN_MATCHES' and match.winner_side == 'P1':
                delta = 1
            elif m_type == 'COMBO_HITS':
                delta = match.max_combo_p1
            elif m_type == 'USE_SUPERS':
                delta = match.telemetry.p1_supers_used if hasattr(match, 'telemetry') else 1
            elif m_type == 'WIN_WITH_CHARACTER' and match.winner_side == 'P1':
                if not pm.mission.target_character or pm.mission.target_character.lower() == match.p1_character.lower():
                    delta = 1

            if delta > 0:
                pm.current_progress = min(target, pm.current_progress + delta)
                if pm.current_progress >= target:
                    pm.is_completed = True
                    pm.completed_at = timezone.now()
                pm.save()

        return newly_unlocked

    @classmethod
    def claim_mission_reward(cls, user, mission_instance_id):
        """Claims reward for completed daily mission."""
        pm = PlayerMission.objects.filter(id=mission_instance_id, user=user, is_completed=True, is_claimed=False).select_related('mission').first()
        if not pm:
            return False, "Mission not completed or already claimed"

        pm.is_claimed = True
        pm.save()

        profile = user.profile
        profile.add_xp(pm.mission.xp_reward)
        profile.fight_credits += pm.mission.credits_reward
        profile.save()

        return True, {
            'xp_earned': pm.mission.xp_reward,
            'credits_earned': pm.mission.credits_reward,
            'new_total_xp': profile.total_xp,
            'new_credits': profile.fight_credits,
            'level': profile.level,
        }
