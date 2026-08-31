from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth import login, authenticate, logout
from django.contrib.auth.forms import AuthenticationForm
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.http import JsonResponse
from django.views.decorators.http import require_POST
from .models import PlayerProfile, UserPreference
from .forms import UserRegisterForm, ProfileUpdateForm, UserPreferenceForm

def register_view(request):
    if request.user.is_authenticated:
        return redirect('game:mode_select')

    if request.method == 'POST':
        form = UserRegisterForm(request.POST)
        if form.is_valid():
            user = form.save(commit=False)
            user.set_password(form.cleaned_data['password'])
            user.save()
            messages.success(request, f"Welcome to the Battle Arena, {user.username}! Your fighter profile has been registered.")
            login(request, user)
            return redirect('game:mode_select')
    else:
        form = UserRegisterForm()

    return render(request, 'accounts/register.html', {'form': form})

def login_view(request):
    if request.user.is_authenticated:
        return redirect('game:mode_select')

    if request.method == 'POST':
        form = AuthenticationForm(request, data=request.POST)
        if form.is_valid():
            user = form.get_user()
            login(request, user)
            messages.success(request, f"Welcome back, {user.username}!")
            next_url = request.GET.get('next', 'game:mode_select')
            return redirect(next_url)
        else:
            messages.error(request, "Invalid username or password.")
    else:
        form = AuthenticationForm()

    return render(request, 'accounts/login.html', {'form': form})

def logout_view(request):
    logout(request)
    messages.info(request, "You have been logged out of the Battle Arena.")
    return redirect('game:home')

@login_required
def profile_view(request, username=None):
    if username:
        profile = get_object_or_404(PlayerProfile, user__username=username)
        is_owner = (request.user == profile.user)
    else:
        profile = request.user.profile
        is_owner = True

    # Retrieve match history & achievements
    recent_matches = profile.user.p1_matches.select_related('player1', 'player2').order_by('-created_at')[:10]
    unlocked_achievements = profile.user.unlocked_achievements.select_related('achievement').order_by('-unlocked_at')[:8]

    profile_form = ProfileUpdateForm(instance=profile) if is_owner else None
    pref_form = UserPreferenceForm(instance=request.user.preferences) if is_owner else None

    if request.method == 'POST' and is_owner:
        if 'update_profile' in request.POST:
            profile_form = ProfileUpdateForm(request.POST, instance=profile)
            if profile_form.is_valid():
                profile_form.save()
                messages.success(request, "Profile updated successfully!")
                return redirect('accounts:profile')
        elif 'update_preferences' in request.POST:
            pref_form = UserPreferenceForm(request.POST, instance=request.user.preferences)
            if pref_form.is_valid():
                pref_form.save()
                messages.success(request, "Game preferences saved!")
                return redirect('accounts:profile')

    context = {
        'profile': profile,
        'is_owner': is_owner,
        'recent_matches': recent_matches,
        'unlocked_achievements': unlocked_achievements,
        'profile_form': profile_form,
        'pref_form': pref_form,
    }
    return render(request, 'accounts/profile.html', context)

@login_required
@require_POST
def update_preferences_api(request):
    try:
        import json
        data = json.loads(request.body.decode('utf-8'))
        pref = request.user.preferences
        if 'sound_volume' in data:
            pref.sound_volume = float(data['sound_volume'])
        if 'music_volume' in data:
            pref.music_volume = float(data['music_volume'])
        if 'show_hitboxes' in data:
            pref.show_hitboxes = bool(data['show_hitboxes'])
        if 'show_input_history' in data:
            pref.show_input_history = bool(data['show_input_history'])
        pref.save()
        return JsonResponse({'status': 'success', 'message': 'Preferences updated'})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=400)
