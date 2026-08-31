from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('accounts/', include('apps.accounts.urls', namespace='accounts')),
    path('combat/', include('apps.combat.urls', namespace='combat')),
    path('progression/', include('apps.progression.urls', namespace='progression')),
    path('leaderboard/', include('apps.leaderboard.urls', namespace='leaderboard')),
    path('', include('apps.game.urls', namespace='game')),
]

if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
