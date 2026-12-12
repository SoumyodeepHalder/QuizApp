from django.contrib.auth import authenticate
from django.db.models import Count, Sum
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle

from . import opentdb
from .models import QuizAttempt
from .serializers import LoginSerializer, SignupSerializer, StartQuizSerializer, SubmitSerializer


class AuthThrottle(AnonRateThrottle):
    scope = "auth"


def _session(user):
    token, _ = Token.objects.get_or_create(user=user)
    return {"token": token.key, "user": {"username": user.username, "email": user.email}}


@api_view(["POST"])
@permission_classes([AllowAny])
@throttle_classes([AuthThrottle])
def signup(request):
    serializer = SignupSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    return Response(_session(serializer.save()), status=status.HTTP_201_CREATED)


@api_view(["POST"])
@permission_classes([AllowAny])
@throttle_classes([AuthThrottle])
def login(request):
    serializer = LoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = authenticate(request, **serializer.validated_data)
    if user is None:
        return Response({"detail": "Wrong username or password."}, status=status.HTTP_400_BAD_REQUEST)
    return Response(_session(user))


@api_view(["POST"])
def logout(request):
    Token.objects.filter(user=request.user).delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(["GET"])
def me(request):
    return Response({"username": request.user.username, "email": request.user.email})


@api_view(["GET"])
def categories(request):
    try:
        return Response(opentdb.get_categories())
    except opentdb.TriviaError as exc:
        return Response({"detail": str(exc)}, status=status.HTTP_502_BAD_GATEWAY)


@api_view(["POST"])
def start_quiz(request):
    serializer = StartQuizSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    options = serializer.validated_data
    try:
        questions = opentdb.get_questions(
            options["amount"], options.get("category"), options.get("difficulty"), options.get("type"))
    except opentdb.TriviaError as exc:
        return Response({"detail": str(exc)}, status=status.HTTP_502_BAD_GATEWAY)

    attempt = QuizAttempt.objects.create(
        user=request.user,
        category=questions[0]["category"] if options.get("category") else "Any category",
        difficulty=options.get("difficulty") or "any",
        questions=questions,
        total=len(questions),
    )
    # Correct answers stay on the server until the quiz is submitted.
    public = [{k: v for k, v in q.items() if k != "correct_answer"} for q in questions]
    return Response({"id": attempt.id, "questions": public}, status=status.HTTP_201_CREATED)


def _summary(attempt):
    return {
        "id": attempt.id,
        "category": attempt.category,
        "difficulty": attempt.difficulty,
        "score": attempt.score,
        "total": attempt.total,
        "completed_at": attempt.completed_at,
    }


def _detail(attempt):
    review = [
        {"question": q["question"], "options": q["options"],
         "correct_answer": q["correct_answer"], "your_answer": a}
        for q, a in zip(attempt.questions, attempt.answers)
    ]
    return {**_summary(attempt), "review": review}


@api_view(["POST"])
def submit_quiz(request, pk):
    attempt = get_object_or_404(QuizAttempt, pk=pk, user=request.user)
    serializer = SubmitSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    answers = serializer.validated_data["answers"]
    if len(answers) != attempt.total:
        return Response({"detail": "Send one answer per question."}, status=status.HTTP_400_BAD_REQUEST)

    score = sum(a == q["correct_answer"] for q, a in zip(attempt.questions, answers))
    # Conditional update so a quiz can only be scored once, even with parallel requests.
    updated = QuizAttempt.objects.filter(pk=attempt.pk, completed_at__isnull=True).update(
        answers=answers, score=score, completed_at=timezone.now())
    if not updated:
        return Response({"detail": "This quiz was already submitted."}, status=status.HTTP_409_CONFLICT)
    attempt.refresh_from_db()
    return Response(_detail(attempt))


@api_view(["GET"])
def history(request):
    attempts = request.user.attempts.filter(completed_at__isnull=False).order_by("-completed_at")[:50]
    return Response([_summary(a) for a in attempts])


@api_view(["GET"])
def attempt_detail(request, pk):
    attempt = get_object_or_404(QuizAttempt, pk=pk, user=request.user, completed_at__isnull=False)
    return Response(_detail(attempt))


@api_view(["GET"])
def leaderboard(request):
    rows = (QuizAttempt.objects.filter(completed_at__isnull=False)
            .values("user__username")
            .annotate(points=Sum("score"), answered=Sum("total"), quizzes=Count("id"))
            .order_by("-points", "answered", "user__username")[:10])
    return Response([
        {"username": r["user__username"], "points": r["points"], "quizzes": r["quizzes"],
         "accuracy": round(100 * r["points"] / r["answered"])}
        for r in rows
    ])
