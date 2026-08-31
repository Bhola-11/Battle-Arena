from django.shortcuts import render, get_object_or_404, redirect
from django.http import JsonResponse
from django.contrib.auth.decorators import login_required
from .models import Character, Skin, Stage

def home_view(request):
    characters = Character.objects.all()
    stages = Stage.objects.all()
    return render(request, 'game/home.html', {
        'characters': characters,
        'stages': stages,
    })

def mode_select_view(request):
    return render(request, 'game/mode_select.html')

def character_select_view(request):
    mode = request.GET.get('mode', 'ai') # 'local', 'ai', 'training'
    difficulty = request.GET.get('difficulty', 'normal') # 'easy', 'normal', 'hard', 'expert'
    ai_personality = request.GET.get('personality', 'balanced') # 'defensive', 'aggressive', 'balanced', 'combo'
    stage_code = request.GET.get('stage', 'neo_tokyo')

    characters = Character.objects.prefetch_related('skins').all()
    stages = Stage.objects.all()

    return render(request, 'game/character_select.html', {
        'characters': characters,
        'stages': stages,
        'game_mode': mode,
        'ai_difficulty': difficulty,
        'ai_personality': ai_personality,
        'selected_stage': stage_code,
    })

def arena_view(request):
    mode = request.GET.get('mode', 'ai')
    p1_char = request.GET.get('p1', 'ignis')
    p2_char = request.GET.get('p2', 'zephyr')
    difficulty = request.GET.get('difficulty', 'normal')
    personality = request.GET.get('personality', 'balanced')
    stage_code = request.GET.get('stage', 'neo_tokyo')
    p1_skin = request.GET.get('p1_skin', 'default')
    p2_skin = request.GET.get('p2_skin', 'default')

    characters = {c.code: c for c in Character.objects.all()}
    stage = Stage.objects.filter(code=stage_code).first()

    context = {
        'game_mode': mode,
        'p1_code': p1_char,
        'p2_code': p2_char,
        'p1_char': characters.get(p1_char),
        'p2_char': characters.get(p2_char),
        'difficulty': difficulty,
        'personality': personality,
        'stage_code': stage_code,
        'stage': stage,
        'p1_skin': p1_skin,
        'p2_skin': p2_skin,
        'is_training': False,
    }
    return render(request, 'game/arena.html', context)

def training_view(request):
    p1_char = request.GET.get('p1', 'ignis')
    p2_char = request.GET.get('p2', 'zephyr')
    stage_code = request.GET.get('stage', 'dojo')

    characters = {c.code: c for c in Character.objects.all()}
    stage = Stage.objects.filter(code=stage_code).first()

    context = {
        'game_mode': 'training',
        'p1_code': p1_char,
        'p2_code': p2_char,
        'p1_char': characters.get(p1_char),
        'p2_char': characters.get(p2_char),
        'difficulty': 'normal',
        'personality': 'balanced',
        'stage_code': stage_code,
        'stage': stage,
        'p1_skin': 'default',
        'p2_skin': 'default',
        'is_training': True,
    }
    return render(request, 'game/arena.html', context)

def character_list_api(request):
    characters = Character.objects.prefetch_related('skins').all()
    data = []
    for c in characters:
        skins_data = [{'code': s.code, 'name': s.name, 'primary': s.primary_color, 'secondary': s.secondary_color, 'accent': s.accent_color} for s in c.skins.all()]
        data.append({
            'code': c.code,
            'name': c.name,
            'title': c.title,
            'archetype': c.archetype,
            'difficulty': c.difficulty,
            'description': c.description,
            'stats': {
                'health': c.stat_health,
                'speed': c.stat_speed,
                'power': c.stat_power,
                'defense': c.stat_defense,
                'reach': c.stat_reach,
                'super': c.stat_super,
            },
            'moves': {
                'light': c.light_attack_name,
                'heavy': c.heavy_attack_name,
                'special1': {'name': c.special1_name, 'desc': c.special1_desc},
                'special2': {'name': c.special2_name, 'desc': c.special2_desc},
                'super': {'name': c.super_name, 'desc': c.super_desc},
            },
            'colors': {
                'primary': c.primary_color,
                'secondary': c.secondary_color,
                'accent': c.accent_color,
            },
            'skins': skins_data,
        })
    return JsonResponse({'status': 'success', 'characters': data})
