#!/bin/bash

# Portfolio V2 Deployment Script — macOS (Mac Mini)
# GitHub Actions tarafından SSH ile çalıştırılır

set -e

# Renkler
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log_info()  { echo -e "${GREEN}[INFO]${NC} $1"; }
log_warn()  { echo -e "${YELLOW}[WARN]${NC} $1"; }
log_error() { echo -e "${RED}[ERROR]${NC} $1"; }

# Homebrew PATH (GitHub Actions SSH oturumu için gerekli)
export PATH="/opt/homebrew/bin:/opt/homebrew/sbin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:$PATH"

PROJECT_DIR="$HOME/portfolio-v2"

echo "🚀 Portfolio V2 Deploy Başlıyor..."
echo "Proje dizini: $PROJECT_DIR"

# Gerekli araçlar kontrol
command -v git  >/dev/null 2>&1 || { log_error "git bulunamadı"; exit 1; }
command -v node >/dev/null 2>&1 || { log_error "node bulunamadı"; exit 1; }
command -v npm  >/dev/null 2>&1 || { log_error "npm bulunamadı"; exit 1; }
command -v go   >/dev/null 2>&1 || { log_error "go bulunamadı"; exit 1; }

log_info "Tüm araçlar mevcut ✓"

# Proje dizinine geç
cd "$PROJECT_DIR"

# Son değişiklikleri çek
log_info "Git pull yapılıyor..."
git pull origin master

# ─── Frontend Build ───────────────────────────────────────────────
log_info "Frontend bağımlılıkları yükleniyor..."
npm ci --prefer-offline

log_info "Next.js build alınıyor..."
rm -rf .next node_modules/.cache
npm run build

# Build doğrulama
if [ ! -d ".next" ]; then
    log_error "Build başarısız — .next dizini oluşturulmadı"
    exit 1
fi

if [ ! -d ".next/static/css" ] || [ -z "$(ls -A .next/static/css 2>/dev/null)" ]; then
    log_error "CSS dosyaları oluşturulmadı"
    exit 1
fi

log_info "Frontend build başarılı ✓"

# ─── Backend Build ────────────────────────────────────────────────
log_info "Go backend derleniyor..."
cd backend
go build -o portfolio-backend .
cd ..

log_info "Backend build başarılı ✓"

# Upload klasörlerini oluştur (yoksa)
mkdir -p backend/uploads backend/blog-upload backend/skills-upload backend/logs

# ─── Servisleri Yeniden Başlat ────────────────────────────────────
log_info "Frontend servisi yeniden başlatılıyor..."
launchctl unload "$HOME/Library/LaunchAgents/me.serkanursavas.frontend.plist" 2>/dev/null || true
sleep 1
launchctl load   "$HOME/Library/LaunchAgents/me.serkanursavas.frontend.plist"

log_info "Backend servisi yeniden başlatılıyor..."
launchctl unload "$HOME/Library/LaunchAgents/me.serkanursavas.backend.plist" 2>/dev/null || true
sleep 1
launchctl load   "$HOME/Library/LaunchAgents/me.serkanursavas.backend.plist"

log_info "Nginx reload yapılıyor..."
/opt/homebrew/bin/nginx -t && /opt/homebrew/bin/nginx -s reload

# ─── Health Check ─────────────────────────────────────────────────
log_info "Servisler başlaması için bekleniyor..."
sleep 6

BACKEND_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8081/health 2>/dev/null)
FRONTEND_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 2>/dev/null)

if [ "$BACKEND_STATUS" = "200" ]; then
    log_info "✅ Backend çalışıyor (port 8081)"
else
    log_warn "⚠️  Backend yanıt vermiyor (HTTP: $BACKEND_STATUS)"
fi

if [ "$FRONTEND_STATUS" = "200" ]; then
    log_info "✅ Frontend çalışıyor (port 3000)"
else
    log_warn "⚠️  Frontend yanıt vermiyor (HTTP: $FRONTEND_STATUS)"
fi

echo ""
log_info "🎉 Deploy tamamlandı!"
log_info "Site: https://serkanursavas.me"
log_info "Admin: https://admin.serkanursavas.me/admin"
log_info "API: http://localhost:8081/health"
