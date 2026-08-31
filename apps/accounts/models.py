from django.db import models
from django.contrib.auth.models import User
import math

class RankTier(models.TextChoices):
    BRONZE = 'BRONZE', 'Bronze'
    SILVER = 'SILVER', 'Silver'
    GOLD = 'GOLD', 'Gold'
    PLATINUM = 'PLATINUM', 'Platinum'
    DIAMOND = 'DIAMOND', 'Diamond'
    MASTER = 'MASTER', 'Master'
    GRANDMASTER = 'GRANDMASTER', 'Grandmaster'

class PlayerProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    nickname = models.CharField(max_length=50, blank=True)
    avatar_icon = models.CharField(max_length=50, default='ignis')
    title = models.CharField(max_length=100, default='Arena Rookie')
    
    # Progression
    level = models.PositiveIntegerField(default=1)
    current_xp = models.PositiveIntegerField(default=0)
    total_xp = models.PositiveIntegerField(default=0)
    fight_credits = models.PositiveIntegerField(default=100)
    
    # Competitive Rank & ELO
    elo_rating = models.PositiveIntegerField(default=1200)
    rank_tier = models.CharField(max_length=20, choices=RankTier.choices, default=RankTier.BRONZE)
    peak_elo = models.PositiveIntegerField(default=1200)
    
    # Stats
    matches_played = models.PositiveIntegerField(default=0)
    matches_won = models.PositiveIntegerField(default=0)
    matches_lost = models.PositiveIntegerField(default=0)
    rounds_won = models.PositiveIntegerField(default=0)
    rounds_lost = models.PositiveIntegerField(default=0)
    highest_combo = models.PositiveIntegerField(default=0)
    perfect_rounds = models.PositiveIntegerField(default=0)
    total_damage_dealt = models.BigIntegerField(default=0)
    favorite_character = models.CharField(max_length=50, default='Ignis')
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-elo_rating', '-total_xp']

    def __str__(self):
        return f"{self.display_name} (Lv.{self.level} - {self.rank_tier})"

    @property
    def display_name(self):
        return self.nickname if self.nickname else self.user.username

    @property
    def win_rate(self):
        if self.matches_played == 0:
            return 0.0
        return round((self.matches_won / self.matches_played) * 100, 1)

    @property
    def xp_for_next_level(self):
        # Quadratic XP progression curve: 100 * level^1.5
        return int(150 * (self.level ** 1.35))

    @property
    def xp_progress_percentage(self):
        needed = self.xp_for_next_level
        if needed <= 0:
            return 100
        return min(100, max(0, int((self.current_xp / needed) * 100)))

    def add_xp(self, amount):
        if amount <= 0:
            return 0
        self.total_xp += amount
        self.current_xp += amount
        levels_gained = 0
        while self.current_xp >= self.xp_for_next_level:
            self.current_xp -= self.xp_for_next_level
            self.level += 1
            levels_gained += 1
            self.fight_credits += 50 * self.level
            self.update_title()
        self.save()
        return levels_gained

    def update_elo(self, delta):
        self.elo_rating = max(100, self.elo_rating + delta)
        if self.elo_rating > self.peak_elo:
            self.peak_elo = self.elo_rating
        self.update_rank_tier()
        self.save()

    def update_rank_tier(self):
        elo = self.elo_rating
        if elo >= 2200:
            self.rank_tier = RankTier.GRANDMASTER
        elif elo >= 1900:
            self.rank_tier = RankTier.MASTER
        elif elo >= 1650:
            self.rank_tier = RankTier.DIAMOND
        elif elo >= 1450:
            self.rank_tier = RankTier.PLATINUM
        elif elo >= 1250:
            self.rank_tier = RankTier.GOLD
        elif elo >= 1050:
            self.rank_tier = RankTier.SILVER
        else:
            self.rank_tier = RankTier.BRONZE

    def update_title(self):
        if self.level >= 50:
            self.title = 'Living Legend'
        elif self.level >= 35:
            self.title = 'Grandmaster of the Ring'
        elif self.level >= 25:
            self.title = 'Apex Fighter'
        elif self.level >= 15:
            self.title = 'Combo Specialist'
        elif self.level >= 8:
            self.title = 'Arena Contender'
        elif self.level >= 3:
            self.title = 'Brawler'
        else:
            self.title = 'Arena Rookie'


class UserPreference(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='preferences')
    sound_volume = models.FloatField(default=0.8)
    music_volume = models.FloatField(default=0.6)
    show_hitboxes = models.BooleanField(default=False)
    show_input_history = models.BooleanField(default=True)
    p1_key_left = models.CharField(max_length=20, default='KeyA')
    p1_key_right = models.CharField(max_length=20, default='KeyD')
    p1_key_jump = models.CharField(max_length=20, default='KeyW')
    p1_key_crouch = models.CharField(max_length=20, default='KeyS')
    p1_key_light = models.CharField(max_length=20, default='KeyF')
    p1_key_heavy = models.CharField(max_length=20, default='KeyG')
    p1_key_special = models.CharField(max_length=20, default='KeyR')
    p1_key_super = models.CharField(max_length=20, default='Space')
    p1_key_block = models.CharField(max_length=20, default='KeyC')

    def __str__(self):
        return f"Preferences for {self.user.username}"
