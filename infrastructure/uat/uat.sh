#!/usr/bin/env bash
# Runs on YOUR LAPTOP, from the repo. Talks to the UAT server over SSH (host alias in ~/.ssh/config,
# `edutrack-uat` unless UAT_HOST says otherwise). See infrastructure/uat/README.md.
#
#   uat.sh setup                 first time: copy the code, install Docker, write uat.env
#   uat.sh env                   edit the server's settings (opens nano on the server)
#   uat.sh deploy [REF]          copy REF (default origin/dev) to the server and release it
#   uat.sh status                what is running
#   uat.sh logs [service]        follow the logs (api, web, caddy, …)
#   uat.sh admin EMAIL FIRST LAST
#                                invite a back-office Platform Administrator
#   uat.sh backup                back up the database now
#   uat.sh ssh                   open a shell on the server
#   uat.sh try [down]            run the UAT stack on this machine (https://uat.127-0-0-1.nip.io:8443)
set -euo pipefail

HOST="${UAT_HOST:-edutrack-uat}"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
HERE="$ROOT/infrastructure/uat"

remote() { ssh "$HOST" "$@"; }

# Copies the committed tree at $1 (never uncommitted changes) to ~/edutrack/src on the server.
ship() {
  local ref="$1" sha
  git -C "$ROOT" fetch -q origin
  sha="$(git -C "$ROOT" rev-parse --verify "$ref^{commit}")"
  echo "Copying $ref ($(git -C "$ROOT" log -1 --format='%h %s' "$sha")) to $HOST…"
  git -C "$ROOT" archive --format=tar "$sha" | gzip | remote "set -e
    mkdir -p ~/edutrack
    rm -rf ~/edutrack/src.new ~/edutrack/src.old
    mkdir ~/edutrack/src.new
    tar -xzf - -C ~/edutrack/src.new
    echo '$sha' > ~/edutrack/src.new/.release
    if [ -d ~/edutrack/src ]; then mv ~/edutrack/src ~/edutrack/src.old; fi
    mv ~/edutrack/src.new ~/edutrack/src
    rm -rf ~/edutrack/src.old"
}

try_local() {
  local env_file="$HERE/.try.env"
  local compose=(docker compose -p edutrack-uat-try -f "$HERE/compose.yml" --env-file "$env_file")
  if [[ "${1:-}" == down ]]; then
    "${compose[@]}" down
    return
  fi
  if [[ ! -f "$env_file" ]]; then
    # *.nip.io names resolve to the IP inside them, so every school address reaches this machine.
    # Email goes to the local Mailpit (npm run infra:up), http://localhost:8025.
    cat >"$env_file" <<EOF
UAT_DOMAIN=uat.127-0-0-1.nip.io
CERTIFICATES=internal
HTTP_PORT=8080
HTTPS_PORT=8443
PUBLIC_PORT_SUFFIX=:8443
NODE_TLS_REJECT_UNAUTHORIZED=0
ACME_EMAIL=uat@example.com
SMTP_HOST=host.docker.internal
SMTP_PORT=1025
MAIL_FROM="EduTrack UAT <no-reply@edutrack.ng>"
SUPPORT_EMAIL=support@edutrack.ng
POSTGRES_PASSWORD=$(openssl rand -hex 16)
JWT_SECRET=$(openssl rand -hex 32)
S3_ACCESS_KEY_ID=edutrack-try
S3_SECRET_ACCESS_KEY=$(openssl rand -hex 16)
EOF
  fi
  "${compose[@]}" build
  "${compose[@]}" up -d --wait postgres redis storage
  "${compose[@]}" run --rm --no-deps -T api npx prisma migrate deploy
  "${compose[@]}" up -d
  echo "Up: https://console.uat.127-0-0-1.nip.io:8443 (the certificate is local, so the browser warns once)."
}

cmd="${1:-help}"
shift || true
case "$cmd" in
  setup)
    ship "${1:-origin/dev}"
    ssh -t "$HOST" "sudo bash ~/edutrack/src/infrastructure/uat/server-setup.sh"
    ;;
  env) ssh -t "$HOST" "nano ~/edutrack/uat.env" ;;
  deploy)
    ship "${1:-origin/dev}"
    remote "uat release"
    ;;
  status | backup) remote "uat $cmd" ;;
  logs) ssh -t "$HOST" "uat logs $*" ;;
  admin)
    [[ $# -eq 3 ]] || { echo "Usage: uat.sh admin EMAIL FIRST-NAME LAST-NAME" >&2; exit 1; }
    remote "uat admin --email $(printf %q "$1") --first-name $(printf %q "$2") --last-name $(printf %q "$3")"
    ;;
  ssh) ssh "$HOST" ;;
  try) try_local "$@" ;;
  *) sed -n '2,15p' "$0" | sed 's/^# \{0,1\}//' ;;
esac
