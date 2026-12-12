"""Small client for https://opentdb.com (no API key needed)."""
import json
import random
import threading
import time
from urllib.error import URLError
from urllib.parse import unquote, urlencode
from urllib.request import urlopen

from django.conf import settings
from django.core.cache import cache

# The API allows one request per IP every 5 seconds.
MIN_INTERVAL = 5
_lock = threading.Lock()
_last_request = 0.0

ERRORS = {
    1: "Not enough questions for these choices. Try fewer questions or another category.",
    2: "The trivia service rejected the request.",
    5: "The trivia service is busy. Please wait a few seconds and try again.",
}


class TriviaError(Exception):
    pass


def _get_json(path, params=None):
    url = f"{settings.OPENTDB_BASE_URL}/{path}"
    if params:
        url += "?" + urlencode(params)
    try:
        with urlopen(url, timeout=10) as response:
            return json.load(response)
    except (URLError, TimeoutError, ValueError) as exc:
        # A 429 also lands here (HTTPError is a URLError).
        if getattr(exc, "code", None) == 429:
            raise TriviaError(ERRORS[5]) from exc
        raise TriviaError("Could not reach the trivia service. Please try again.") from exc


def get_categories():
    categories = cache.get("categories")
    if categories is None:
        categories = _get_json("api_category.php").get("trivia_categories", [])
        cache.set("categories", categories, 60 * 60 * 24)
    return categories


def get_questions(amount, category=None, difficulty=None, question_type=None):
    global _last_request
    params = {"amount": amount, "encode": "url3986"}
    if category:
        params["category"] = category
    if difficulty:
        params["difficulty"] = difficulty
    if question_type:
        params["type"] = question_type

    with _lock:
        wait = MIN_INTERVAL - (time.monotonic() - _last_request)
        if wait > 0:
            time.sleep(wait)
        try:
            data = _get_json("api.php", params)
        finally:
            _last_request = time.monotonic()

    code = data.get("response_code")
    if code != 0 or not data.get("results"):
        raise TriviaError(ERRORS.get(code, "The trivia service returned no questions."))
    return [_clean(item) for item in data["results"]]


def _clean(item):
    correct = unquote(item["correct_answer"])
    options = [correct] + [unquote(a) for a in item["incorrect_answers"]]
    if unquote(item["type"]) == "boolean":
        options = ["True", "False"]
    else:
        random.shuffle(options)
    return {
        "question": unquote(item["question"]),
        "options": options,
        "correct_answer": correct,
        "category": unquote(item["category"]),
        "difficulty": unquote(item["difficulty"]),
    }
