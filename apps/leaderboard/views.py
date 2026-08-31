from django.shortcuts import render
from django.http import JsonResponse
from apps.accounts.models import PlayerProfile
from .models import Season

def leaderboard_view(request):
    tab = request.GET.get('tab', 'elo') # 'elo', 'wins', 'level', 'damage'
    
    if tab == 'wins':
        profiles = PlayerProfile.objects.select_related('user').order_by('-matches_won', '-elo_rating')[:50]
    elif tab == 'level':
        profiles = PlayerProfile.objects.select_related('user').order_by('-level', '-total_xp')[:50]
    elif tab == 'damage':
        profiles = PlayerProfile.objects.select_related('user').order_by('-total_damage_dealt')[:50]
    else: # default 'elo'
        profiles = PlayerProfile.objects.select_related('user').order_by('-elo_rating', '-matches_won')[:50]

    active_season = Season.objects.filter(is_active=True).first()

    return render(request, 'leaderboard/leaderboard.html', {
        'profiles': profiles,
        'active_tab': tab,
        'active_season': active_season,
    })

def leaderboard_api(request):
    profiles = PlayerProfile.objects.select_related('user').order_by('-elo_rating')[:20]
    data = []
    rank = 1
    for p in profiles:
        data.append({
            'rank': rank,
            'username': p.display_name,
            'avatar': p.avatar_icon,
            'title': p.title,
            'level': p.level,
            'rank_tier': p.rank_tier,
            'elo': p.elo_rating,
            'matches_won': p.matches_won,
            'matches_lost': p.matches_lost,
            'win_rate': p.win_rate,
            'favorite_character': p.favorite_character,
        })
        rank += 1
    return JsonResponse({'status': 'success', 'leaderboard': data})
