from celery import shared_task
from django.utils import timezone
from apps.accounts.models import PlayerProfile
from .models import Season, RankingSnapshot

@shared_task
def recalculate_global_rankings():
    """Generates ranking snapshots for active season leaderboard."""
    active_season = Season.objects.filter(is_active=True).first()
    profiles = PlayerProfile.objects.select_related('user').order_by('-elo_rating', '-matches_won')[:100]
    
    rank = 1
    snapshots = []
    for p in profiles:
        snapshots.append(RankingSnapshot(
            user=p.user,
            season=active_season,
            rank_position=rank,
            elo_rating=p.elo_rating,
            rank_tier=p.rank_tier,
            level=p.level,
            matches_won=p.matches_won,
            matches_lost=p.matches_lost,
            win_rate=p.win_rate,
        ))
        rank += 1

    RankingSnapshot.objects.bulk_create(snapshots)
    return f"Generated {len(snapshots)} ranking snapshots at {timezone.now()}"
