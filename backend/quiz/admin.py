from django.contrib import admin

from .models import QuizAttempt


@admin.register(QuizAttempt)
class QuizAttemptAdmin(admin.ModelAdmin):
    list_display = ("user", "category", "difficulty", "score", "total", "completed_at")
    list_filter = ("difficulty", "category")
