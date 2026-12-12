#!/usr/bin/env bash
set -o errexit

pip install -r backend/requirements.txt
(cd frontend && npm ci --include=dev && npm run build)
cd backend
python manage.py collectstatic --no-input
python manage.py migrate
