from django.contrib import admin
from .models import PlayerProfile, UserPreference

@admin.register(PlayerProfile)
class PlayerProfileAdmin(admin.ModelAdmin):
    list_display = ('display_name', 'user', 'level', 'rank_tier', 'elo_rating', 'matches_played', 'matches_won', 'win_rate')
    search_fields = ('user__username', 'nickname')
    list_filter = ('rank_tier', 'level')
    ordering = ('-elo_rating',)

@admin.register(UserPreference)
class UserPreferenceAdmin(admin.ModelAdmin):
    list_display = ('user', 'sound_volume', 'music_volume', 'show_hitboxes', 'show_input_history')
