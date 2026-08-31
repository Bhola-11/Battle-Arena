import pytest
from django.contrib.auth.models import User
from django.urls import reverse
from apps.leaderboard.models import Season

@pytest.mark.django_db
def test_leaderboard_view_and_api(client):
    user1 = User.objects.create_user(username='champion_1', password='Password123!')
    user1.profile.update_elo(400) # 1600 ELO

    user2 = User.objects.create_user(username='challenger_2', password='Password123!')
    user2.profile.update_elo(200) # 1400 ELO

    response = client.get(reverse('leaderboard:leaderboard'))
    assert response.status_code == 200
    assert 'champion_1' in response.content.decode('utf-8')

    api_res = client.get(reverse('leaderboard:api_rankings'))
    assert api_res.status_code == 200
    data = api_res.json()
    assert data['status'] == 'success'
    assert data['leaderboard'][0]['username'] == 'champion_1'
