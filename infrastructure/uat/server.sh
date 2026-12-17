#!/usr/bin/env bash
# Runs ON the UAT server, as the `uat` command (server-setup.sh links ~/edutrack/uat here).
# From your laptop, infrastructure/uat/uat.sh calls it over SSH.
#
#   uat release            build the images from ~/edutrack/src, migrate the database, restart
#   uat status             what is running, and whether the API answers
#   uat logs [service]     follow the logs (api, web, caddy, postgres, redis, storage)
#   uat admin --email E --first-name F --last-name L
#                          invite a back-office Platform Administrator (first-time set-up)
#   uat backup             dump the database to ~/edutrack/backups (also runs nightly)
#   uat restore FILE       replace the database with a backup (asks first)
#   uat compose ARGS…      any other docker compose command for the UAT stack
set -euo pipefail

HOME_DIR="${EDUTRACK_HOME:-$HOME/edutrack}"
ENV_FILE="$HOME_DIR/uat.env"
COMPOSE_FILE="$HOME_DIR/src/infrastructure/uat/compose.yml"
BACKUPS="$HOME_DIR/backups"
KEEP_BACKUPS=14

compose() { docker compose -p ${UAT_PROJECT:-edutrack-uat} -f "$COMPOSE_FILE" --env-file "$ENV_FILE" "$@"; }

# The value of KEY in uat.env (quotes removed), or empty.
setting() {
  sed -n "s/^$1=//p" "$ENV_FILE" | tail -n 1 | sed -e 's/^"\(.*\)"$/\1/' -e "s/^'\(.*\)'$/\1/"
}

check_settings() {
  [[ -f "$ENV_FILE" ]] || { echo "Missing $ENV_FILE: run server-setup.sh first." >&2; exit 1; }
  local missing=()
  local required=(UAT_DOMAIN ACME_EMAIL SMTP_HOST MAIL_FROM SUPPORT_EMAIL POSTGRES_PASSWORD JWT_SECRET S3_ACCESS_KEY_ID S3_SECRET_ACCESS_KEY)
  [[ "$(setting CERTIFICATES)" == internal ]] || required+=(CLOUDFLARE_API_TOKEN)
  for key in "${required[@]}"; do
    [[ -n "$(setting "$key")" ]] || missing+=("$key")
  done
  if ((${#missing[@]})); then
    echo "Fill in these settings first (nano $ENV_FILE): ${missing[*]}" >&2
    exit 1
  fi
}

wait_for_api() {
  echo "Waiting for the API…"
  for _ in $(seq 1 60); do
    if compose exec -T api wget -qO- http://127.0.0.1:8000/api/health/live >/dev/null 2>&1; then
      echo "API is up."
      return 0
    fi
    sleep 3
  done
  echo "The API did not come up. Last log lines:" >&2
  compose logs --tail 60 api >&2
  return 1
}

cmd="${1:-help}"
shift || true
case "$cmd" in
  release)
    check_settings
    echo "Building images (the first build takes 10–20 minutes)…"
    compose build --pull
    compose up -d --wait postgres redis storage
    echo "Applying database migrations…"
    compose run --rm --no-deps -T api npx prisma migrate deploy
    compose up -d --remove-orphans
    wait_for_api
    docker image prune -f >/dev/null
    domain="$(setting UAT_DOMAIN)"
    echo "Released. Back office: https://console.$domain  School Admin: https://admin.$domain"
    ;;
  status)
    compose ps
    if compose exec -T api wget -qO- http://127.0.0.1:8000/api/health/live >/dev/null 2>&1; then
      echo "API: up"
    else
      echo "API: not answering"
    fi
    df -h / | tail -n 1 | awk '{print "Disk: " $3 " used of " $2 " (" $5 ")"}'
    ;;
  logs)
    compose logs -f --tail 200 "$@"
    ;;
  admin)
    compose exec -T api node dist/bootstrap-platform.js "$@"
    ;;
  backup)
    mkdir -p "$BACKUPS"
    file="$BACKUPS/edutrack-$(date +%Y%m%d-%H%M%S).dump"
    compose exec -T postgres pg_dump -U edutrack -d edutrack -Fc >"$file.partial"
    mv "$file.partial" "$file"
    # Keep the newest $KEEP_BACKUPS.
    ls -1t "$BACKUPS"/edutrack-*.dump | tail -n +$((KEEP_BACKUPS + 1)) | xargs -r rm -f
    echo "Backed up to $file ($(du -h "$file" | cut -f1))"
    ;;
  restore)
    file="${1:-}"
    [[ -f "$file" ]] || { echo "Usage: uat restore $BACKUPS/edutrack-….dump" >&2; exit 1; }
    read -r -p "This replaces the whole UAT database with $file. Type RESTORE to go on: " answer
    [[ "$answer" == RESTORE ]] || { echo "Cancelled."; exit 1; }
    compose stop api
    compose exec -T postgres pg_restore -U edutrack -d edutrack --clean --if-exists --no-owner <"$file"
    compose start api
    wait_for_api
    ;;
  compose)
    compose "$@"
    ;;
  *)
    sed -n '2,14p' "$0" | sed 's/^# \{0,1\}//'
    ;;
esac
