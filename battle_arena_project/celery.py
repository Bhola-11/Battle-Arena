import os
from celery import Celery
from celery.schedules import crontab

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'battle_arena_project.settings')

app = Celery('battle_arena')
app.config_from_object('django.conf:settings', namespace='CELERY')
app.autodiscover_tasks()

app.conf.beat_schedule = {
    'rotate-daily-missions': {
        'task': 'apps.progression.tasks.rotate_daily_missions',
        'schedule': crontab(hour=0, minute=0),
    },
    'recalculate-leaderboard-ranks': {
        'task': 'apps.leaderboard.tasks.recalculate_global_rankings',
        'schedule': crontab(minute='*/30'),
    },
}
