#!/bin/bash
set -e

echo "Responsyva CRM — Deploy Script"
echo "=================================="

VPS_USER="${VPS_USER:-root}"
VPS_HOST="${VPS_HOST:-your-vps-ip}"
DEPLOY_PATH="/var/www/responsyva-crm"
NGINX_AVAILABLE="/etc/nginx/sites-available/responsyva-crm"
NGINX_ENABLED="/etc/nginx/sites-enabled/responsyva-crm"

echo "Building project..."
npm run build

echo "Uploading to VPS..."
ssh "$VPS_USER@$VPS_HOST" "mkdir -p $DEPLOY_PATH"
rsync -avz --delete dist/ "$VPS_USER@$VPS_HOST:$DEPLOY_PATH/dist/"
scp nginx.conf "$VPS_USER@$VPS_HOST:$NGINX_AVAILABLE"

echo "Configuring Nginx..."
ssh "$VPS_USER@$VPS_HOST" "
  ln -sf $NGINX_AVAILABLE $NGINX_ENABLED 2>/dev/null || true
  nginx -t && systemctl reload nginx
  echo 'Nginx reloaded'
"

echo "Deploy completo! https://crm.responsyva-ai.com.br"
