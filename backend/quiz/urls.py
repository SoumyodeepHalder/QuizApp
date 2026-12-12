from django.urls import path

from . import views

urlpatterns = [
    path("auth/signup/", views.signup),
    path("auth/login/", views.login),
    path("auth/logout/", views.logout),
    path("auth/me/", views.me),
    path("categories/", views.categories),
    path("quiz/start/", views.start_quiz),
    path("quiz/<int:pk>/submit/", views.submit_quiz),
    path("history/", views.history),
    path("history/<int:pk>/", views.attempt_detail),
    path("leaderboard/", views.leaderboard),
]
