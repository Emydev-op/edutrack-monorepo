#!/usr/bin/env bash
# One-time set-up of a fresh Ubuntu server (22.04 or 24.04, ARM or x86) for UAT. Safe to run again.
# Run from your laptop with `infrastructure/uat/uat.sh setup`, which copies the code first and then
# runs this with sudo. It:
#   - installs Docker from Docker's own apt repository
#   - opens ports 80 and 443 in the server's firewall
#   - adds swap on small servers, so the image builds don't run out of memory
#   - creates ~/edutrack (code in src/, settings in uat.env, backups/) and the `uat` command
#   - writes uat.env with freshly generated secrets, leaving only your four blanks
#   - schedules a nightly database backup
set -euo pipefail

if [[ $EUID -ne 0 || -z "${SUDO_USER:-}" ]]; then
  echo "Run with sudo as the server's normal user: sudo bash $0" >&2
  exit 1
fi
USER_NAME="$SUDO_USER"
USER_HOME="$(getent passwd "$USER_NAME" | cut -d: -f6)"
APP_DIR="$USER_HOME/edutrack"
SRC_DIR="$APP_DIR/src"
export DEBIAN_FRONTEND=noninteractive

echo "== Docker"
if ! command -v docker >/dev/null 2>&1; then
  apt-get update -q
  apt-get install -yq ca-certificates curl gnupg
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
  # shellcheck disable=SC1091
  codename="$(. /etc/os-release && echo "$VERSION_CODENAME")"
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $codename stable" \
    >/etc/apt/sources.list.d/docker.list
  apt-get update -q
  apt-get install -yq docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi
apt-get install -yq cron openssl >/dev/null
systemctl enable --now docker cron >/dev/null
usermod -aG docker "$USER_NAME"

echo "== Firewall: ports 80 and 443"
# Oracle's Ubuntu images reject everything but SSH in iptables; open the web ports before that rule.
for rule in "-p tcp --dport 80" "-p tcp --dport 443" "-p udp --dport 443"; do
  # shellcheck disable=SC2086
  iptables -C INPUT $rule -j ACCEPT 2>/dev/null || iptables -I INPUT 5 $rule -j ACCEPT 2>/dev/null || iptables -I INPUT $rule -j ACCEPT
done
if command -v netfilter-persistent >/dev/null 2>&1; then netfilter-persistent save >/dev/null 2>&1 || true; fi
if command -v ufw >/dev/null 2>&1 && ufw status | grep -q "Status: active"; then
  ufw allow 80/tcp >/dev/null
  ufw allow 443 >/dev/null
fi

echo "== Swap"
mem_mb="$(awk '/MemTotal/ {print int($2 / 1024)}' /proc/meminfo)"
if [[ "$mem_mb" -lt 8000 ]] && ! swapon --show | grep -q .; then
  fallocate -l 4G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile >/dev/null
  swapon /swapfile
  grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >>/etc/fstab
  echo "Added 4 GB of swap (${mem_mb} MB of memory)."
else
  echo "Not needed (${mem_mb} MB of memory)."
fi

echo "== ~/edutrack"
[[ -f "$SRC_DIR/infrastructure/uat/server.sh" ]] || {
  echo "The code is not in $SRC_DIR yet: run infrastructure/uat/uat.sh setup from your laptop." >&2
  exit 1
}
install -d -o "$USER_NAME" -g "$USER_NAME" "$APP_DIR" "$APP_DIR/backups"
chmod +x "$SRC_DIR/infrastructure/uat/server.sh"
ln -sf "$SRC_DIR/infrastructure/uat/server.sh" /usr/local/bin/uat

ENV_FILE="$APP_DIR/uat.env"
if [[ ! -f "$ENV_FILE" ]]; then
  cp "$SRC_DIR/infrastructure/uat/uat.env.example" "$ENV_FILE"
  fill() { sed -i "s|^$1=\$|$1=$2|" "$ENV_FILE"; }
  fill POSTGRES_PASSWORD "$(openssl rand -hex 24)"
  fill JWT_SECRET "$(openssl rand -hex 32)"
  fill S3_ACCESS_KEY_ID "edutrack-$(openssl rand -hex 6)"
  fill S3_SECRET_ACCESS_KEY "$(openssl rand -hex 24)"
  echo "Wrote $ENV_FILE with generated secrets."
else
  echo "Keeping the existing $ENV_FILE."
fi
chown "$USER_NAME:$USER_NAME" "$ENV_FILE"
chmod 600 "$ENV_FILE"

echo "== Nightly backup (02:30 server time)"
cron_line="30 2 * * * /usr/local/bin/uat backup >>$APP_DIR/backups/backup.log 2>&1"
( crontab -u "$USER_NAME" -l 2>/dev/null | grep -v 'uat backup' ; echo "$cron_line" ) | crontab -u "$USER_NAME" -

echo
echo "Done. Next: fill in the blanks in $ENV_FILE, then run infrastructure/uat/uat.sh deploy from your laptop."
