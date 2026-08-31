import json
from django.shortcuts import render, get_object_or_404, redirect
from django.http import JsonResponse
from django.contrib.auth.decorators import login_required
from django.views.decorators.http import require_POST
from .models import Match, Round, MatchTelemetry
from .services import MatchService

@require_POST
def report_match_result(request):
    """
    API endpoint invoked by the Canvas Game Engine upon match conclusion.
    """
    if not request.user.is_authenticated:
        return JsonResponse({'status': 'guest', 'message': 'Guest match completed without account sync.'})

    try:
        data = json.loads(request.body.decode('utf-8'))
        result = MatchService.process_match_result(request.user, data)
        return JsonResponse({'status': 'success', 'data': result})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

@login_required
def match_history_view(request):
    matches = Match.objects.filter(player1=request.user).select_related('player1', 'player2').prefetch_related('rounds').order_by('-created_at')[:30]
    return render(request, 'combat/match_history.html', {
        'matches': matches,
    })

@login_required
def match_detail_view(request, match_id):
    match = get_object_or_404(Match.objects.select_related('player1', 'player2').prefetch_related('rounds'), id=match_id)
    telemetry = getattr(match, 'telemetry', None)
    return render(request, 'combat/match_detail.html', {
        'match': match,
        'telemetry': telemetry,
    })
