#!/usr/bin/env bash
set -euo pipefail

DOMAIN="schooliqcrm.srpskanhra.com"
APP_DIR="/opt/SchoolIQ"

echo "=== 1. Installing Docker, Nginx & Certbot ==="
apt-get update -y
apt-get install -y ca-certificates curl gnupg nginx certbot python3-certbot-nginx git

if ! command -v docker >/dev/null 2>&1; then
  curl -fsSL https://get.docker.com | sh
fi

echo "=== 2. Cloning / Updating SchoolIQ ==="
if [ ! -d "$APP_DIR" ]; then
  git clone https://github.com/amitkumardemo/SchoolIQ.git "$APP_DIR"
else
  cd "$APP_DIR" && git pull
fi

cd "$APP_DIR"

echo "=== 3. Starting Backend & Frontend Containers ==="
docker compose up -d --build

echo "=== 4. Configuring Nginx for $DOMAIN ==="
cat >/etc/nginx/sites-available/$DOMAIN <<EOF
server {
    listen 80;
    server_name $DOMAIN;

    client_max_body_size 50M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
        proxy_read_timeout 300s;
    }
}
EOF

ln -sf /etc/nginx/sites-available/$DOMAIN /etc/nginx/sites-enabled/$DOMAIN
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

echo "=== 5. Enabling Free HTTPS SSL ==="
certbot --nginx -d "$DOMAIN" --non-interactive --agree-tos -m admin@srpskanhra.com --redirect

echo "=== DONE! Live at https://$DOMAIN ==="

