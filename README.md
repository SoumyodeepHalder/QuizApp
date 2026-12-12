# Quiz App

React + Bootstrap frontend, Django REST backend, SQLite database, questions from
[Open Trivia Database](https://opentdb.com) (no API key needed).

Features: signup, login, logout, choose category / difficulty / type / length,
server-side scoring, answer review, quiz history, leaderboard, Django admin.

## Requirements

- Python 3.12 or newer
- Node.js 22 or newer
- Internet access (for the trivia questions)

## Run it (two terminals)

Terminal 1, backend:

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate        # creates db.sqlite3
python manage.py runserver
```

Terminal 2, frontend:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 and sign up.

Optional admin panel: `python manage.py createsuperuser`, then
http://127.0.0.1:8000/admin/

Tests: `cd backend && python manage.py test`

## Project layout

```
backend/
  config/            settings and root URLs
  quiz/
    opentdb.py       Open Trivia DB client
    views.py         API endpoints
    models.py        QuizAttempt (users use Django's built-in User)
    serializers.py   input validation
    tests.py
frontend/src/
  api.js             fetch wrapper and token storage
  auth.jsx           login state
  pages/             Login/Signup, Home, Play, Result, History, Leaderboard
```

## API

All except signup and login need `Authorization: Token <token>`.

| Method | URL | Purpose |
|---|---|---|
| POST | /api/auth/signup/ | username, email, password |
| POST | /api/auth/login/ | username, password |
| POST | /api/auth/logout/ | end session |
| GET  | /api/auth/me/ | current user |
| GET  | /api/categories/ | trivia categories |
| POST | /api/quiz/start/ | amount, category, difficulty, type |
| POST | /api/quiz/<id>/submit/ | answers list |
| GET  | /api/history/ and /api/history/<id>/ | past quizzes |
| GET  | /api/leaderboard/ | top 10 |

## Good to know

- Open Trivia DB allows one request every 5 seconds per IP, so starting two
  quizzes back to back can take a few seconds.
- Refreshing the page during a quiz abandons it.
- Logging out ends the session on all devices.

## Deploy on Render (free)

1. Create a free Postgres database at https://neon.com and copy its connection string.
2. Push this folder to a GitHub repository.
3. In Render: New > Blueprint, pick the repository, paste the string as `DATABASE_URL`.

`render.yaml` and `build.sh` hold the rest of the setup.

## Before deploying publicly

The defaults are for local development. Set `DJANGO_DEBUG=0`,
`DJANGO_SECRET_KEY` and `DJANGO_ALLOWED_HOSTS`, serve the `npm run build` output
and `/api` from the same domain over HTTPS, and run Django with a production
server such as gunicorn. The login token is kept in localStorage with no expiry;
consider HttpOnly cookie sessions for a real deployment.
