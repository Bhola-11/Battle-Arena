from django.db import models
from django.contrib.auth.models import User

class MatchMode(models.TextChoices):
    LOCAL = 'LOCAL', 'Local Versus'
    AI = 'AI', 'Player vs AI'
    RANKED = 'RANKED', 'Ranked Match'
    TRAINING = 'TRAINING', 'Training'

class Match(models.Model):
    player1 = models.ForeignKey(User, on_delete=models.CASCADE, related_name='p1_matches')
    player2 = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='p2_matches')
    
    mode = models.CharField(max_length=20, choices=MatchMode.choices, default=MatchMode.AI)
    ai_difficulty = models.CharField(max_length=20, default='normal')
    ai_personality = models.CharField(max_length=20, default='balanced')
    
    p1_character = models.CharField(max_length=50, default='ignis')
    p2_character = models.CharField(max_length=50, default='zephyr')
    stage = models.CharField(max_length=50, default='neo_tokyo')
    
    p1_rounds_won = models.PositiveIntegerField(default=0)
    p2_rounds_won = models.PositiveIntegerField(default=0)
    
    winner = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='won_matches')
    winner_side = models.CharField(max_length=10, default='P1') # 'P1', 'P2', 'DRAW'
    
    duration_seconds = models.FloatField(default=0.0)
    max_combo_p1 = models.PositiveIntegerField(default=0)
    max_combo_p2 = models.PositiveIntegerField(default=0)
    total_damage_p1 = models.PositiveIntegerField(default=0)
    total_damage_p2 = models.PositiveIntegerField(default=0)
    
    p1_xp_earned = models.PositiveIntegerField(default=0)
    p1_elo_delta = models.IntegerField(default=0)
    is_flawless = models.BooleanField(default=False)
    
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        p2_name = self.player2.username if self.player2 else f"AI ({self.ai_difficulty.capitalize()})"
        return f"Match #{self.id}: {self.player1.username} vs {p2_name} [{self.p1_rounds_won}-{self.p2_rounds_won}]"


class Round(models.Model):
    match = models.ForeignKey(Match, on_delete=models.CASCADE, related_name='rounds')
    round_number = models.PositiveIntegerField()
    winner_side = models.CharField(max_length=10) # 'P1', 'P2', 'DRAW'
    p1_remaining_hp = models.PositiveIntegerField(default=0)
    p2_remaining_hp = models.PositiveIntegerField(default=0)
    duration_seconds = models.FloatField(default=0.0)
    is_perfect = models.BooleanField(default=False)

    class Meta:
        ordering = ['round_number']

    def __str__(self):
        return f"Match #{self.match.id} - Round {self.round_number} ({self.winner_side} Win)"


class MatchTelemetry(models.Model):
    match = models.OneToOneField(Match, on_delete=models.CASCADE, related_name='telemetry')
    raw_combat_events = models.JSONField(default=list, blank=True)
    p1_inputs_count = models.PositiveIntegerField(default=0)
    p2_inputs_count = models.PositiveIntegerField(default=0)
    p1_specials_used = models.PositiveIntegerField(default=0)
    p1_supers_used = models.PositiveIntegerField(default=0)
    p1_blocks_count = models.PositiveIntegerField(default=0)

    def __str__(self):
        return f"Telemetry for Match #{self.match.id}"
