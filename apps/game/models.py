from django.db import models

class Character(models.Model):
    code = models.CharField(max_length=30, unique=True)
    name = models.CharField(max_length=50)
    title = models.CharField(max_length=100)
    archetype = models.CharField(max_length=50)
    difficulty = models.CharField(max_length=20, default='Medium')
    description = models.TextField()
    lore = models.TextField(blank=True)
    
    # Stats (1-10 scale)
    stat_health = models.PositiveIntegerField(default=7)
    stat_speed = models.PositiveIntegerField(default=7)
    stat_power = models.PositiveIntegerField(default=7)
    stat_defense = models.PositiveIntegerField(default=7)
    stat_reach = models.PositiveIntegerField(default=6)
    stat_super = models.PositiveIntegerField(default=7)
    
    # Move descriptions
    light_attack_name = models.CharField(max_length=50, default='Quick Jab')
    heavy_attack_name = models.CharField(max_length=50, default='Heavy Strike')
    special1_name = models.CharField(max_length=50)
    special1_desc = models.TextField()
    special2_name = models.CharField(max_length=50)
    special2_desc = models.TextField()
    super_name = models.CharField(max_length=50)
    super_desc = models.TextField()

    # Aesthetic Theme
    primary_color = models.CharField(max_length=20, default='#FF3366')
    secondary_color = models.CharField(max_length=20, default='#FF9900')
    accent_color = models.CharField(max_length=20, default='#FFEE00')
    
    # Unlocking
    is_unlocked_by_default = models.BooleanField(default=True)
    unlock_level = models.PositiveIntegerField(default=1)

    class Meta:
        ordering = ['unlock_level', 'name']

    def __str__(self):
        return f"{self.name} - {self.title}"


class Skin(models.Model):
    character = models.ForeignKey(Character, on_delete=models.CASCADE, related_name='skins')
    name = models.CharField(max_length=50)
    code = models.CharField(max_length=50)
    primary_color = models.CharField(max_length=20)
    secondary_color = models.CharField(max_length=20)
    accent_color = models.CharField(max_length=20)
    unlock_cost_credits = models.PositiveIntegerField(default=200)
    required_level = models.PositiveIntegerField(default=1)
    is_default = models.BooleanField(default=False)

    class Meta:
        unique_together = ('character', 'code')

    def __str__(self):
        return f"{self.character.name} - {self.name}"


class Stage(models.Model):
    code = models.CharField(max_length=30, unique=True)
    name = models.CharField(max_length=60)
    subtitle = models.CharField(max_length=100)
    bg_gradient_top = models.CharField(max_length=20, default='#0B0C10')
    bg_gradient_bottom = models.CharField(max_length=20, default='#1F2833')
    floor_color = models.CharField(max_length=20, default='#45A29E')
    grid_glow_color = models.CharField(max_length=20, default='#66FCF1')
    particle_type = models.CharField(max_length=30, default='sparks') # sparks, embers, sakura, void

    def __str__(self):
        return self.name
