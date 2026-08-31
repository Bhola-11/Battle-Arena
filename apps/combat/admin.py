from django.contrib import admin
from .models import Match, Round, MatchTelemetry

class RoundInline(admin.TabularInline):
    model = Round
    extra = 0

class TelemetryInline(admin.StackedInline):
    model = MatchTelemetry
    extra = 0

@admin.register(Match)
class MatchAdmin(admin.ModelAdmin):
    list_display = ('id', 'player1', 'p1_character', 'p2_character', 'mode', 'winner_side', 'p1_rounds_won', 'p2_rounds_won', 'created_at')
    list_filter = ('mode', 'winner_side', 'ai_difficulty')
    search_fields = ('player1__username', 'p1_character', 'p2_character')
    inlines = [RoundInline, TelemetryInline]

@admin.register(Round)
class RoundAdmin(admin.ModelAdmin):
    list_display = ('match', 'round_number', 'winner_side', 'p1_remaining_hp', 'p2_remaining_hp', 'is_perfect')

@admin.register(MatchTelemetry)
class MatchTelemetryAdmin(admin.ModelAdmin):
    list_display = ('match', 'p1_inputs_count', 'p1_specials_used', 'p1_supers_used')
