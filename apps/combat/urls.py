from django.urls import path
from . import views

app_name = 'combat'

urlpatterns = [
    path('api/report-match/', views.report_match_result, name='api_report_match'),
    path('history/', views.match_history_view, name='history'),
    path('match/<int:match_id>/', views.match_detail_view, name='match_detail'),
]
