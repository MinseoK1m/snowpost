#!/usr/bin/env bash
# 서버를 처음 한 번만 설정하는 스크립트예요. (Ubuntu 22.04 / 24.04, root 로 실행)
# 여러 번 실행해도 괜찮아요.
#
# 사용법:
#   sudo bash setup-server.sh <도메인> "<배포용 SSH 공개키>"
# 예:
#   sudo bash setup-server.sh example.com "ssh-ed25519 AAAA... github-deploy"
#
# 하는 일: Node 설치 → 방화벽/침입차단 → deploy 사용자 → 앱 서비스 등록 → Caddy(HTTPS 자동)
set -euo pipefail

DOMAIN="${1:-}"
PUBKEY="${2:-}"
if [[ -z "$DOMAIN" || -z "$PUBKEY" ]]; then
  echo "사용법: sudo bash setup-server.sh <도메인> \"<배포용 SSH 공개키>\"" >&2
  exit 1
fi
if [[ $EUID -ne 0 ]]; then
  echo "root 로 실행해 주세요 (sudo bash ...)" >&2
  exit 1
fi
if [[ ! "$DOMAIN" =~ ^[A-Za-z0-9.-]+$ ]]; then
  echo "도메인 형식이 올바르지 않아요: $DOMAIN" >&2
  exit 1
fi

APP_DIR=/var/www/snowpost
export DEBIAN_FRONTEND=noninteractive

echo "==> 기본 패키지"
apt-get update -y
apt-get install -y curl ca-certificates gnupg debian-keyring debian-archive-keyring apt-transport-https ufw fail2ban unattended-upgrades

echo "==> Node.js 22"
if ! command -v node >/dev/null || [[ "$(node -v | cut -d. -f1)" != "v22" ]]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi

echo "==> Caddy"
if ! command -v caddy >/dev/null; then
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | tee /etc/apt/sources.list.d/caddy-stable.list >/dev/null
  apt-get update -y
  apt-get install -y caddy
fi

echo "==> deploy 사용자"
id deploy >/dev/null 2>&1 || adduser --disabled-password --gecos "" deploy
install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
echo "$PUBKEY" > /home/deploy/.ssh/authorized_keys
chown deploy:deploy /home/deploy/.ssh/authorized_keys
chmod 600 /home/deploy/.ssh/authorized_keys

install -d -o deploy -g deploy "$APP_DIR" "$APP_DIR/releases"

echo "==> 앱 서비스 (systemd)"
cat > /etc/systemd/system/snowpost.service <<'UNIT'
[Unit]
Description=Snowpost (Next.js)
After=network.target

[Service]
User=deploy
WorkingDirectory=/var/www/snowpost/current
Environment=NODE_ENV=production
Environment=PORT=3000
Environment=HOSTNAME=127.0.0.1
ExecStart=/usr/bin/node server.js
Restart=always
RestartSec=3
NoNewPrivileges=true
ProtectSystem=full
PrivateTmp=true

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable snowpost.service

echo "==> 배포 스크립트 (새 버전으로 교체, 실패하면 이전 버전으로 복구)"
cat > /usr/local/bin/snowpost-activate <<'ACT'
#!/usr/bin/env bash
# 사용법: snowpost-activate <릴리스 이름>
set -euo pipefail
APP=/var/www/snowpost
REL="${1:?릴리스 이름이 필요해요}"
[[ "$REL" =~ ^[A-Za-z0-9._-]+$ ]] || { echo "잘못된 릴리스 이름"; exit 1; }
NEW="$APP/releases/$REL"
[[ -f "$NEW/server.js" ]] || { echo "server.js 가 없어요: $NEW"; exit 1; }

PREV=""
[[ -L "$APP/current" ]] && PREV="$(readlink -f "$APP/current")"

ln -sfn "$NEW" "$APP/current.tmp"
mv -T "$APP/current.tmp" "$APP/current"
sudo /bin/systemctl restart snowpost.service

ok=0
for _ in $(seq 1 30); do
  if curl -fs -o /dev/null --max-time 3 http://127.0.0.1:3000/; then ok=1; break; fi
  sleep 1
done

if [[ $ok -ne 1 ]]; then
  echo "새 버전이 응답하지 않아요. 이전 버전으로 되돌립니다."
  if [[ -n "$PREV" && -d "$PREV" ]]; then
    ln -sfn "$PREV" "$APP/current.tmp"
    mv -T "$APP/current.tmp" "$APP/current"
    sudo /bin/systemctl restart snowpost.service
  fi
  exit 1
fi

# 최근 5개 버전만 남겨요
cd "$APP/releases"
ls -1dt */ | tail -n +6 | xargs -r rm -rf --
echo "배포 완료: $REL"
ACT
chmod 755 /usr/local/bin/snowpost-activate

# deploy 사용자는 이 서비스 재시작만 비밀번호 없이 허용
cat > /etc/sudoers.d/snowpost <<'SUDO'
deploy ALL=(root) NOPASSWD: /bin/systemctl restart snowpost.service
SUDO
chmod 440 /etc/sudoers.d/snowpost
visudo -cf /etc/sudoers.d/snowpost >/dev/null

echo "==> Caddy 설정 (HTTPS 자동 발급)"
cat > /etc/caddy/Caddyfile <<CADDY
www.${DOMAIN} {
	redir https://${DOMAIN}{uri} permanent
}

${DOMAIN} {
	encode zstd gzip
	reverse_proxy 127.0.0.1:3000
}
CADDY
systemctl enable caddy
systemctl restart caddy

echo "==> 방화벽 / 자동 보안 업데이트"
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable
systemctl enable --now fail2ban
dpkg-reconfigure -f noninteractive unattended-upgrades || true

cat <<DONE

설정이 끝났어요. (첫 배포가 올라가기 전에는 사이트가 502 오류로 보이는 게 정상이에요)
다음: GitHub 저장소 Secrets 를 넣고 main 에 푸시하세요. (deploy/README.md 참고)
DONE
