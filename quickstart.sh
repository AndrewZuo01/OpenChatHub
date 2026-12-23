#!/bin/sh
set -eu
cd "$(dirname "$0")"
umask 077
if ! docker compose version >/dev/null 2>&1 || ! docker info >/dev/null 2>&1; then
  echo 'Start Docker Desktop or install Docker Engine with Compose v2. Alternatively use npm run quickstart.' >&2
  exit 1
fi
if [ ! -e .env ]; then
  password=$(openssl rand -hex 24)
  port=${HUB_PORT:-3000}
  origin=${SITE_URL:-http://localhost:$port}
  (
    set -C
    echo "SITE_URL=$origin"
    echo "HUB_PORT=$port"
    echo "ADMIN_PASSWORD=$password"
    echo "PAYMENT_MODE=test"
    echo "EXAMPLES=on"
  ) > .env
fi
docker compose up -d --build --wait
echo 'Ready. Open the SITE_URL in .env. Use Sign in or sign up > Creator sign-in and the ADMIN_PASSWORD in .env.'
