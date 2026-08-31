import pytest
from django.urls import reverse
from apps.game.models import Character, Stage

@pytest.mark.django_db
def test_character_model_and_api(client):
    char = Character.objects.create(
        code='ignis_test',
        name='Ignis',
        title='The Blaze Striker',
        archetype='Rushdown',
        description='Fast combos',
        stat_health=8,
        stat_speed=9,
        stat_power=7,
        stat_defense=6,
        stat_reach=5,
        stat_super=8,
        special1_name='Dragon Upper',
        special1_desc='Rising flame',
        special2_name='Solar Flare',
        special2_desc='Fireball',
        super_name='Cataclysm Kick',
        super_desc='Super divekick'
    )
    assert char.code == 'ignis_test'

    response = client.get(reverse('game:api_characters'))
    assert response.status_code == 200
    data = response.json()
    assert data['status'] == 'success'
    assert len(data['characters']) >= 1

@pytest.mark.django_db
def test_mode_and_character_select_views(client):
    res_home = client.get(reverse('game:home'))
    assert res_home.status_code == 200

    res_mode = client.get(reverse('game:mode_select'))
    assert res_mode.status_code == 200

    res_select = client.get(reverse('game:character_select') + '?mode=ai&difficulty=normal')
    assert res_select.status_code == 200
