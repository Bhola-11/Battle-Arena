from django.db import transaction
from .models import Match, Round, MatchTelemetry
from apps.accounts.models import PlayerProfile
from apps.progression.services import ProgressionService

class MatchService:
    @classmethod
    @transaction.atomic
    def process_match_result(cls, user, match_data):
        """
        Processes match completion payload from frontend Canvas engine:
        - Creates Match, Round, and Telemetry records
        - Updates Player stats & ELO
        - Computes dynamic XP rewards based on performance
        - Triggers Achievement & Daily Mission evaluations
        """
        mode = match_data.get('mode', 'AI').upper()
        ai_difficulty = match_data.get('ai_difficulty', 'normal').lower()
        ai_personality = match_data.get('ai_personality', 'balanced').lower()
        p1_char = match_data.get('p1_character', 'ignis')
        p2_char = match_data.get('p2_character', 'zephyr')
        stage = match_data.get('stage', 'neo_tokyo')
        p1_rounds = int(match_data.get('p1_rounds_won', 0))
        p2_rounds = int(match_data.get('p2_rounds_won', 0))
        winner_side = match_data.get('winner_side', 'P1')
        duration = float(match_data.get('duration_seconds', 0.0))
        max_combo = int(match_data.get('max_combo_p1', 0))
        total_damage = int(match_data.get('total_damage_p1', 0))
        rounds_data = match_data.get('rounds', [])
        telemetry_data = match_data.get('telemetry', {})

        is_p1_winner = (winner_side == 'P1')
        is_flawless = (p1_rounds >= 2 and p2_rounds == 0)

        # Base XP calculation
        base_xp = 100 if is_p1_winner else 40
        if mode == 'AI':
            multiplier = {'easy': 0.8, 'normal': 1.0, 'hard': 1.5, 'expert': 2.2}.get(ai_difficulty, 1.0)
            base_xp = int(base_xp * multiplier)
        elif mode == 'LOCAL':
            base_xp = int(base_xp * 0.7)

        # Performance bonus XP
        bonus_xp = (max_combo * 10) + (50 if is_flawless else 0)
        total_xp_earned = base_xp + bonus_xp

        # ELO delta calculation
        elo_delta = 0
        if is_p1_winner:
            elo_multiplier = {'easy': 5, 'normal': 15, 'hard': 25, 'expert': 40}.get(ai_difficulty, 15)
            elo_delta = elo_multiplier
        else:
            elo_delta = -10 if ai_difficulty in ['hard', 'expert'] else -5

        # Create Match record
        match = Match.objects.create(
            player1=user,
            player2=None,
            mode=mode,
            ai_difficulty=ai_difficulty,
            ai_personality=ai_personality,
            p1_character=p1_char,
            p2_character=p2_char,
            stage=stage,
            p1_rounds_won=p1_rounds,
            p2_rounds_won=p2_rounds,
            winner=user if is_p1_winner else None,
            winner_side=winner_side,
            duration_seconds=duration,
            max_combo_p1=max_combo,
            max_combo_p2=int(match_data.get('max_combo_p2', 0)),
            total_damage_p1=total_damage,
            total_damage_p2=int(match_data.get('total_damage_p2', 0)),
            p1_xp_earned=total_xp_earned,
            p1_elo_delta=elo_delta,
            is_flawless=is_flawless,
        )

        # Create Round records
        has_perfect_round = False
        for r in rounds_data:
            is_perf = bool(r.get('is_perfect', False))
            if is_perf and r.get('winner_side') == 'P1':
                has_perfect_round = True
            Round.objects.create(
                match=match,
                round_number=int(r.get('round_number', 1)),
                winner_side=r.get('winner_side', 'P1'),
                p1_remaining_hp=int(r.get('p1_remaining_hp', 0)),
                p2_remaining_hp=int(r.get('p2_remaining_hp', 0)),
                duration_seconds=float(r.get('duration_seconds', 0.0)),
                is_perfect=is_perf
            )

        # Create Telemetry
        MatchTelemetry.objects.create(
            match=match,
            raw_combat_events=telemetry_data.get('events', []),
            p1_inputs_count=int(telemetry_data.get('p1_inputs_count', 0)),
            p2_inputs_count=int(telemetry_data.get('p2_inputs_count', 0)),
            p1_specials_used=int(telemetry_data.get('p1_specials_used', 0)),
            p1_supers_used=int(telemetry_data.get('p1_supers_used', 0)),
            p1_blocks_count=int(telemetry_data.get('p1_blocks_count', 0)),
        )

        # Update Player Profile
        profile, _ = PlayerProfile.objects.get_or_create(user=user)
        profile.matches_played += 1
        if is_p1_winner:
            profile.matches_won += 1
        else:
            profile.matches_lost += 1
        profile.rounds_won += p1_rounds
        profile.rounds_lost += p2_rounds
        profile.total_damage_dealt += total_damage
        if max_combo > profile.highest_combo:
            profile.highest_combo = max_combo
        if has_perfect_round:
            profile.perfect_rounds += 1
        profile.favorite_character = p1_char.capitalize()
        
        # Apply ELO & XP
        profile.update_elo(elo_delta)
        levels_gained = profile.add_xp(total_xp_earned)

        # Evaluate Achievements & Daily Missions
        newly_unlocked_achievements = ProgressionService.evaluate_match_progression(user, match, profile)

        return {
            'match_id': match.id,
            'winner_side': winner_side,
            'is_winner': is_p1_winner,
            'xp_earned': total_xp_earned,
            'elo_delta': elo_delta,
            'new_elo': profile.elo_rating,
            'rank_tier': profile.rank_tier,
            'current_level': profile.level,
            'levels_gained': levels_gained,
            'xp_progress': profile.xp_progress_percentage,
            'unlocked_achievements': newly_unlocked_achievements,
        }
