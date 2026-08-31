from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone

class AchievementCategory(models.TextChoices):
    COMBAT = 'COMBAT', 'Combat'
    MASTERY = 'MASTERY', 'Mastery'
    RANKED = 'RANKED', 'Ranked'
    SPECIAL = 'SPECIAL', 'Special Feat'

class Achievement(models.Model):
    code = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=100)
    description = models.TextField()
    category = models.CharField(max_length=20, choices=AchievementCategory.choices, default=AchievementCategory.COMBAT)
    icon_name = models.CharField(max_length=50, default='trophy')
    
    xp_reward = models.PositiveIntegerField(default=100)
    credits_reward = models.PositiveIntegerField(default=50)
    
    requirement_type = models.CharField(max_length=50)
    requirement_value = models.PositiveIntegerField(default=1)

    class Meta:
        ordering = ['category', 'requirement_value']

    def __str__(self):
        return f"[{self.category}] {self.name} (+{self.xp_reward} XP)"


class PlayerAchievement(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='unlocked_achievements')
    achievement = models.ForeignKey(Achievement, on_delete=models.CASCADE, related_name='awarded_to')
    unlocked_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'achievement')
        ordering = ['-unlocked_at']

    def __str__(self):
        return f"{self.user.username} unlocked {self.achievement.name}"


class DailyMission(models.Model):
    code = models.CharField(max_length=50, unique=True)
    title = models.CharField(max_length=100)
    description = models.TextField()
    mission_type = models.CharField(max_length=50) # 'PLAY_MATCHES', 'WIN_MATCHES', 'COMBO_HITS', 'USE_SUPERS', 'PERFECT_ROUND'
    target_value = models.PositiveIntegerField(default=1)
    target_character = models.CharField(max_length=50, blank=True)
    xp_reward = models.PositiveIntegerField(default=150)
    credits_reward = models.PositiveIntegerField(default=75)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"Mission: {self.title} (Target: {self.target_value})"


class PlayerMission(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='active_missions')
    mission = models.ForeignKey(DailyMission, on_delete=models.CASCADE, related_name='player_instances')
    current_progress = models.PositiveIntegerField(default=0)
    is_completed = models.BooleanField(default=False)
    is_claimed = models.BooleanField(default=False)
    assigned_date = models.DateField(default=timezone.now)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = ('user', 'mission', 'assigned_date')
        ordering = ['is_claimed', '-is_completed', 'id']

    def __str__(self):
        return f"{self.user.username} - {self.mission.title} [{self.current_progress}/{self.mission.target_value}]"

    @property
    def progress_percentage(self):
        if self.mission.target_value == 0:
            return 100
        return min(100, int((self.current_progress / self.mission.target_value) * 100))
