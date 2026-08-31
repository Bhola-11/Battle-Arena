from django.contrib import admin
from .models import Achievement, PlayerAchievement, DailyMission, PlayerMission

@admin.register(Achievement)
class AchievementAdmin(admin.ModelAdmin):
    list_display = ('name', 'code', 'category', 'requirement_type', 'requirement_value', 'xp_reward', 'credits_reward')
    list_filter = ('category', 'requirement_type')
    search_fields = ('name', 'code')

@admin.register(PlayerAchievement)
class PlayerAchievementAdmin(admin.ModelAdmin):
    list_display = ('user', 'achievement', 'unlocked_at')
    search_fields = ('user__username', 'achievement__name')

@admin.register(DailyMission)
class DailyMissionAdmin(admin.ModelAdmin):
    list_display = ('title', 'code', 'mission_type', 'target_value', 'xp_reward', 'is_active')
    list_filter = ('mission_type', 'is_active')

@admin.register(PlayerMission)
class PlayerMissionAdmin(admin.ModelAdmin):
    list_display = ('user', 'mission', 'current_progress', 'is_completed', 'is_claimed', 'assigned_date')
    list_filter = ('is_completed', 'is_claimed', 'assigned_date')
