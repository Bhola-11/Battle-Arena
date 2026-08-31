import pytest
from django.contrib.auth.models import User
from apps.progression.models import Achievement, DailyMission, PlayerMission, PlayerAchievement
from apps.progression.services import ProgressionService

@pytest.mark.django_db
def test_ensure_daily_missions():
    user = User.objects.create_user(username='mission_warrior', password='Password123!')
    mission = DailyMission.objects.create(
        code='test_mission_win',
        title='Win Battles',
        description='Win 2 matches',
        mission_type='WIN_MATCHES',
        target_value=2,
        xp_reward=200,
        credits_reward=100,
        is_active=True
    )

    missions = ProgressionService.ensure_daily_missions_for_user(user)
    assert len(missions) >= 1
    pm = PlayerMission.objects.filter(user=user, mission=mission).first()
    assert pm is not None
    assert pm.current_progress == 0

@pytest.mark.django_db
def test_claim_mission_reward():
    user = User.objects.create_user(username='reward_collector', password='Password123!')
    mission = DailyMission.objects.create(
        code='test_claim',
        title='Test Claim',
        description='Complete claim',
        mission_type='PLAY_MATCHES',
        target_value=1,
        xp_reward=150,
        credits_reward=75,
        is_active=True
    )
    pm = PlayerMission.objects.create(
        user=user,
        mission=mission,
        current_progress=1,
        is_completed=True,
        is_claimed=False
    )

    success, res = ProgressionService.claim_mission_reward(user, pm.id)
    assert success is True
    assert res['xp_earned'] == 150
    assert res['new_credits'] >= 175 # starting 100 + 75
    pm.refresh_from_db()
    assert pm.is_claimed is True
