from django.contrib import admin
from .models import Season, RankingSnapshot

@admin.register(Season)
class SeasonAdmin(admin.ModelAdmin):
    list_display = ('name', 'season_number', 'start_date', 'end_date', 'is_active')
    list_filter = ('is_active',)

@admin.register(RankingSnapshot)
class RankingSnapshotAdmin(admin.ModelAdmin):
    list_display = ('rank_position', 'user', 'elo_rating', 'rank_tier', 'level', 'recorded_at')
    list_filter = ('rank_tier', 'season')
