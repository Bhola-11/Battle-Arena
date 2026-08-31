import pytest
import json
from django.contrib.auth.models import User
from django.urls import reverse
from apps.combat.models import Match, Round

@pytest.mark.django_db
def test_report_match_result_api(client):
    user = User.objects.create_user(username='test_brawler', password='Password123!')
    client.force_login(user)

    payload = {
        'mode': 'AI',
        'ai_difficulty': 'normal',
        'ai_personality': 'balanced',
        'p1_character': 'ignis',
        'p2_character': 'zephyr',
        'stage': 'neo_tokyo',
        'p1_rounds_won': 2,
        'p2_rounds_won': 0,
        'winner_side': 'P1',
        'duration_seconds': 45.2,
        'max_combo_p1': 6,
        'total_damage_p1': 1800,
        'rounds': [
            {'round_number': 1, 'winner_side': 'P1', 'p1_remaining_hp': 600, 'p2_remaining_hp': 0, 'duration_seconds': 22.0, 'is_perfect': False},
            {'round_number': 2, 'winner_side': 'P1', 'p1_remaining_hp': 1000, 'p2_remaining_hp': 0, 'duration_seconds': 23.2, 'is_perfect': True}
        ],
        'telemetry': {
            'events': [],
            'p1_inputs_count': 120,
            'p2_inputs_count': 90,
            'p1_specials_used': 4,
            'p1_supers_used': 1,
            'p1_blocks_count': 6
        }
    }

    response = client.post(
        reverse('combat:api_report_match'),
        data=json.dumps(payload),
        content_type='application/json'
    )

    assert response.status_code == 200
    res_data = response.json()
    assert res_data['status'] == 'success'
    assert res_data['data']['is_winner'] is True
    assert res_data['data']['xp_earned'] > 0

    # Verify Database records
    match = Match.objects.get(id=res_data['data']['match_id'])
    assert match.player1 == user
    assert match.p1_rounds_won == 2
    assert match.rounds.count() == 2
    assert match.is_flawless is True

    # Verify Profile updates
    user.profile.refresh_from_db()
    profile = user.profile
    assert profile.matches_won == 1
    assert profile.perfect_rounds == 1
    assert profile.highest_combo == 6
