#!/bin/bash
# macOS Güvenlik Ayarları - Bir kez sudo ile çalıştır
# Kullanım: sudo bash ~/portfolio-v2/deployment/scripts/mac-security-setup.sh

set -e

echo "=== macOS Güvenlik Kurulumu ==="

# 1. Remote Login (SSH) etkinleştir
echo "[1/4] SSH Remote Login etkinleştiriliyor..."
systemsetup -setremotelogin on 2>/dev/null || true
# Alternatif yöntem (eğer systemsetup çalışmazsa):
launchctl load -w /System/Library/LaunchDaemons/ssh.plist 2>/dev/null || true
echo "✓ SSH etkinleştirildi"

# 2. SSH Daemon güvenlik ayarları
echo "[2/4] SSH güvenlik ayarları yapılandırılıyor..."
SSHD_CONFIG="/etc/ssh/sshd_config"

# Mevcut ayarları güncelle
if grep -q "^PasswordAuthentication" "$SSHD_CONFIG"; then
    sed -i '' 's/^PasswordAuthentication.*/PasswordAuthentication no/' "$SSHD_CONFIG"
else
    echo "PasswordAuthentication no" >> "$SSHD_CONFIG"
fi

if grep -q "^PermitRootLogin" "$SSHD_CONFIG"; then
    sed -i '' 's/^PermitRootLogin.*/PermitRootLogin no/' "$SSHD_CONFIG"
else
    echo "PermitRootLogin no" >> "$SSHD_CONFIG"
fi

if grep -q "^PubkeyAuthentication" "$SSHD_CONFIG"; then
    sed -i '' 's/^PubkeyAuthentication.*/PubkeyAuthentication yes/' "$SSHD_CONFIG"
else
    echo "PubkeyAuthentication yes" >> "$SSHD_CONFIG"
fi

# SSH servisini yeniden başlat
launchctl stop com.openssh.sshd 2>/dev/null || true
launchctl start com.openssh.sshd 2>/dev/null || true
echo "✓ SSH güvenlik ayarları tamamlandı (sadece key auth)"

# 3. Firewall etkinleştir
echo "[3/4] Firewall etkinleştiriliyor..."
/usr/libexec/ApplicationFirewall/socketfilterfw --setglobalstate on
echo "✓ Firewall etkinleştirildi"

# 4. Nginx ve SSH için firewall kuralları
echo "[4/4] Firewall port kuralları (nginx ve ssh)..."
/usr/libexec/ApplicationFirewall/socketfilterfw --add /opt/homebrew/opt/nginx/bin/nginx 2>/dev/null || true
/usr/libexec/ApplicationFirewall/socketfilterfw --unblockapp /opt/homebrew/opt/nginx/bin/nginx 2>/dev/null || true
echo "✓ Nginx firewall'dan muaf tutuldu"

echo ""
echo "=== Kurulum Tamamlandı ==="
echo "Önemli: Router'dan şu port yönlendirmelerini yapmanız gerekiyor:"
echo "  80  → 192.168.1.105:8080  (HTTP/Nginx)"
echo "  443 → 192.168.1.105:8443  (HTTPS/Nginx - SSL sonrası)"
echo "  22  → 192.168.1.105:22    (SSH - isteğe bağlı, sadece ihtiyaç halinde)"
