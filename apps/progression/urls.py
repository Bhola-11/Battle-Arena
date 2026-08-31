from django.urls import path
from . import views

app_name = 'progression'

urlpatterns = [
    path('achievements/', views.achievements_view, name='achievements'),
    path('missions/', views.missions_view, name='missions'),
    path('missions/<int:mission_id>/claim/', views.claim_mission_reward_api, name='claim_mission'),
]
