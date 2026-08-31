from celery import shared_task
from django.contrib.auth.models import User
from django.utils import timezone
from .services import ProgressionService

@shared_task
def rotate_daily_missions():
    """Daily Celery beat task to initialize missions for all active players."""
    today = timezone.now().date()
    users = User.objects.filter(is_active=True)
    count = 0
    for u in users:
        ProgressionService.ensure_daily_missions_for_user(u)
        count += 1
    return f"Rotated daily missions for {count} users on {today}"
