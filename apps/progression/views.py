from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from django.http import JsonResponse
from django.views.decorators.http import require_POST
from .models import Achievement, PlayerAchievement, DailyMission, PlayerMission
from .services import ProgressionService

@login_required
def achievements_view(request):
    all_achievements = Achievement.objects.all()
    unlocked_dict = {
        pa.achievement_id: pa.unlocked_at
        for pa in PlayerAchievement.objects.filter(user=request.user)
    }

    achievements_data = []
    for ach in all_achievements:
        is_unlocked = ach.id in unlocked_dict
        achievements_data.append({
            'achievement': ach,
            'is_unlocked': is_unlocked,
            'unlocked_at': unlocked_dict.get(ach.id),
        })

    return render(request, 'progression/achievements.html', {
        'achievements_data': achievements_data,
        'total_unlocked': len(unlocked_dict),
        'total_count': len(all_achievements),
    })

@login_required
def missions_view(request):
    ProgressionService.ensure_daily_missions_for_user(request.user)
    from django.utils import timezone
    today = timezone.now().date()
    player_missions = PlayerMission.objects.filter(user=request.user, assigned_date=today).select_related('mission')

    return render(request, 'progression/missions.html', {
        'player_missions': player_missions,
    })

@login_required
@require_POST
def claim_mission_reward_api(request, mission_id):
    success, result = ProgressionService.claim_mission_reward(request.user, mission_id)
    if success:
        return JsonResponse({'status': 'success', 'data': result})
    else:
        return JsonResponse({'status': 'error', 'message': result}, status=400)
