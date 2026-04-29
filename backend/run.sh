#!/bin/bash
set -e
source venv/bin/activate

if command -v pg_isready >/dev/null 2>&1; then
  pg_isready -h localhost -p 5432 || echo "PostgreSQL may not be running on localhost:5432"
fi

# Use reload only when explicitly requested, because model preload is heavy.
# Example: DEV_RELOAD=1 ./run.sh
if [ "${DEV_RELOAD:-0}" = "1" ]; then
  uvicorn app.main:app --reload --port 8000
else
  uvicorn app.main:app --port 8000
fi