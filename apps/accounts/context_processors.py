def player_stats_processor(request):
    if request.user.is_authenticated:
        profile = getattr(request.user, 'profile', None)
        return {
            'player_profile': profile,
            'current_user': request.user,
        }
    return {
        'player_profile': None,
        'current_user': None,
    }
