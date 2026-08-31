from django.db import models
from django.contrib.auth.models import User

class Season(models.Model):
    name = models.CharField(max_length=100)
    season_number = models.PositiveIntegerField(unique=True)
    start_date = models.DateField()
    end_date = models.DateField()
    is_active = models.BooleanField(default=False)

    class Meta:
        ordering = ['-season_number']

    def __str__(self):
        return f"Season {self.season_number}: {self.name}"

class RankingSnapshot(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='ranking_snapshots')
    season = models.ForeignKey(Season, on_delete=models.CASCADE, null=True, blank=True)
    rank_position = models.PositiveIntegerField()
    elo_rating = models.PositiveIntegerField()
    rank_tier = models.CharField(max_length=20)
    level = models.PositiveIntegerField()
    matches_won = models.PositiveIntegerField()
    matches_lost = models.PositiveIntegerField()
    win_rate = models.FloatField()
    recorded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['rank_position']

    def __str__(self):
        return f"#{self.rank_position} {self.user.username} ({self.elo_rating} ELO)"
