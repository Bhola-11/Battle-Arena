import pytest
from django.contrib.auth.models import User
from apps.accounts.models import PlayerProfile, RankTier

@pytest.mark.django_db
def test_user_creation_creates_player_profile():
    user = User.objects.create_user(username='fighter_ace', password='Password123!')
    assert hasattr(user, 'profile')
    assert user.profile.level == 1
    assert user.profile.elo_rating == 1200
    assert user.profile.rank_tier == RankTier.BRONZE

@pytest.mark.django_db
def test_player_xp_and_level_up():
    user = User.objects.create_user(username='combo_king', password='Password123!')
    profile = user.profile
    
    # Add enough XP to trigger level up
    needed = profile.xp_for_next_level
    levels = profile.add_xp(needed + 50)
    
    assert levels >= 1
    assert profile.level >= 2
    assert profile.total_xp >= needed

@pytest.mark.django_db
def test_elo_and_rank_tier_progression():
    user = User.objects.create_user(username='grandmaster_x', password='Password123!')
    profile = user.profile

    profile.update_elo(300) # 1500 ELO -> PLATINUM
    assert profile.elo_rating == 1500
    assert profile.rank_tier == RankTier.PLATINUM

    profile.update_elo(800) # 2300 ELO -> GRANDMASTER
    assert profile.elo_rating == 2300
    assert profile.rank_tier == RankTier.GRANDMASTER
