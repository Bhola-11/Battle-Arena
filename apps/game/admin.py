from django.contrib import admin
from .models import Character, Skin, Stage

class SkinInline(admin.TabularInline):
    model = Skin
    extra = 1

@admin.register(Character)
class CharacterAdmin(admin.ModelAdmin):
    list_display = ('name', 'code', 'archetype', 'difficulty', 'unlock_level', 'is_unlocked_by_default')
    search_fields = ('name', 'code', 'archetype')
    list_filter = ('difficulty', 'is_unlocked_by_default')
    inlines = [SkinInline]

@admin.register(Skin)
class SkinAdmin(admin.ModelAdmin):
    list_display = ('name', 'character', 'code', 'unlock_cost_credits', 'is_default')
    list_filter = ('character', 'is_default')

@admin.register(Stage)
class StageAdmin(admin.ModelAdmin):
    list_display = ('name', 'code', 'subtitle', 'particle_type')
