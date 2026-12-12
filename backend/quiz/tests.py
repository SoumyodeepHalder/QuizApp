from unittest.mock import patch

from django.core.cache import cache
from rest_framework.test import APITestCase

from . import opentdb
from .models import QuizAttempt

QUESTIONS = [
    {"question": "2+2?", "options": ["3", "4"], "correct_answer": "4", "category": "Math", "difficulty": "easy"},
    {"question": "Sky?", "options": ["Blue", "Red"], "correct_answer": "Blue", "category": "Math", "difficulty": "easy"},
]
PASSWORD = "Str0ng-pass-99"


class QuizApiTests(APITestCase):
    def setUp(self):
        cache.clear()  # resets login throttling between tests

    def signup(self, name="asha"):
        res = self.client.post("/api/auth/signup/", {
            "username": name, "email": f"{name}@example.com", "password": PASSWORD}, format="json")
        self.assertEqual(res.status_code, 201, res.data)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {res.data['token']}")
        return res

    def start(self):
        with patch.object(opentdb, "get_questions", return_value=QUESTIONS):
            return self.client.post("/api/quiz/start/", {"amount": 2}, format="json")

    def test_signup_login_logout(self):
        self.signup()
        self.assertEqual(self.client.get("/api/auth/me/").data["username"], "asha")
        self.assertEqual(self.client.post("/api/auth/logout/").status_code, 204)
        self.assertEqual(self.client.get("/api/auth/me/").status_code, 401)
        self.client.credentials()
        res = self.client.post("/api/auth/login/", {"username": "asha", "password": PASSWORD}, format="json")
        self.assertEqual(res.status_code, 200)
        res = self.client.post("/api/auth/login/", {"username": "asha", "password": "nope"}, format="json")
        self.assertEqual(res.status_code, 400)

    def test_signup_rejects_duplicates_and_weak_passwords(self):
        self.signup()
        self.client.credentials()
        res = self.client.post("/api/auth/signup/", {
            "username": "ASHA", "email": "asha@example.com", "password": PASSWORD}, format="json")
        self.assertEqual(res.status_code, 400)
        self.assertIn("username", res.data)
        self.assertIn("email", res.data)
        res = self.client.post("/api/auth/signup/", {
            "username": "ravi", "email": "ravi@example.com", "password": "123"}, format="json")
        self.assertIn("password", res.data)

    def test_quiz_requires_login(self):
        self.assertEqual(self.start().status_code, 401)

    def test_answers_hidden_and_scored_once(self):
        self.signup()
        res = self.start()
        self.assertNotIn("correct_answer", res.data["questions"][0])
        url = f"/api/quiz/{res.data['id']}/submit/"
        result = self.client.post(url, {"answers": ["4", None]}, format="json")
        self.assertEqual((result.data["score"], result.data["total"]), (1, 2))
        self.assertEqual(self.client.post(url, {"answers": ["4", "Blue"]}, format="json").status_code, 409)
        self.assertEqual(len(self.client.get("/api/history/").data), 1)
        self.assertEqual(self.client.get("/api/leaderboard/").data[0]["accuracy"], 50)

    def test_users_cannot_see_each_others_attempts(self):
        self.signup("asha")
        pk = self.start().data["id"]
        self.signup("ravi")
        res = self.client.post(f"/api/quiz/{pk}/submit/", {"answers": ["4", "Blue"]}, format="json")
        self.assertEqual(res.status_code, 404)
        self.assertEqual(QuizAttempt.objects.get(pk=pk).score, 0)

    def test_trivia_failure_is_reported(self):
        self.signup()
        with patch.object(opentdb, "get_questions", side_effect=opentdb.TriviaError("down")):
            res = self.client.post("/api/quiz/start/", {"amount": 2}, format="json")
        self.assertEqual((res.status_code, res.data["detail"]), (502, "down"))

    def test_decoding(self):
        item = {"type": "multiple", "question": "Who%27s%3F", "correct_answer": "A%20B",
                "incorrect_answers": ["C", "D", "E"], "category": "X", "difficulty": "easy"}
        with patch.object(opentdb, "_get_json", return_value={"response_code": 0, "results": [item]}):
            q = opentdb.get_questions(1)[0]
        self.assertEqual((q["question"], q["correct_answer"]), ("Who's?", "A B"))
        self.assertEqual(sorted(q["options"]), ["A B", "C", "D", "E"])
