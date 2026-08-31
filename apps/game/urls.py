from django.urls import path
from . import views

app_name = 'game'

urlpatterns = [
    path('', views.home_view, name='home'),
    path('modes/', views.mode_select_view, name='mode_select'),
    path('select/', views.character_select_view, name='character_select'),
    path('arena/', views.arena_view, name='arena'),
    path('training/', views.training_view, name='training'),
    path('api/characters/', views.character_list_api, name='api_characters'),
]
