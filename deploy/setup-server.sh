#!/usr/bin/env bash
# ?쒕쾭瑜?泥섏쓬 ??踰덈쭔 ?ㅼ젙?섎뒗 ?ㅽ겕由쏀듃?덉슂. (Ubuntu 22.04 / 24.04, root 濡??ㅽ뻾)
#
# ?ъ슜踰?
#   sudo bash setup-server.sh <?꾨찓?? "<諛고룷??SSH 怨듦컻??"
# ??
#   sudo bash setup-server.sh example.com "ssh-ed25519 AAAA... github-deploy"
#
# ?섎뒗 ?? Node ?ㅼ튂 ??諛⑺솕踰?移⑥엯李⑤떒 ??deploy ?ъ슜???????쒕퉬???깅줉 ??Caddy(HTTPS ?먮룞)
set -euo pipefail

DOMAIN="${1:-}"
PUBKEY="${2:-}"
if [[ -z "$DOMAIN" || -z "$PUBKEY" ]]; then
  echo "?ъ슜踰? sudo bash setup-server.sh <?꾨찓?? \"<諛고룷??SSH 怨듦컻??\"" >&2
  exit 1
fi
if [[ $EUID -ne 0 ]]; then
  echo "root 濡??ㅽ뻾??二쇱꽭??(sudo bash ...)" >&2
  exit 1
fi
if [[ ! "$DOMAIN" =~ ^[A-Za-z0-9.-]+$ ]]; then
  echo "?꾨찓???뺤떇???щ컮瑜댁? ?딆븘?? $DOMAIN" >&2
  exit 1
fi

APP_DIR=/var/www/snowpost
export DEBIAN_FRONTEND=noninteractive

echo "==> 湲곕낯 ?⑦궎吏"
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

echo "==> deploy ?ъ슜??
id deploy >/dev/null 2>&1 || adduser --disabled-password --gecos "" deploy
install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
echo "$PUBKEY" > /home/deploy/.ssh/authorized_keys
chown deploy:deploy /home/deploy/.ssh/authorized_keys
chmod 600 /home/deploy/.ssh/authorized_keys

install -d -o deploy -g deploy "$APP_DIR" "$APP_DIR/releases"

echo "==> ???쒕퉬??(systemd)"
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

echo "==> 諛고룷 ?ㅽ겕由쏀듃 (??踰꾩쟾?쇰줈 援먯껜, ?ㅽ뙣?섎㈃ ?댁쟾 踰꾩쟾?쇰줈 蹂듦뎄)"
cat > /usr/local/bin/snowpost-activate <<'ACT'
#!/usr/bin/env bash
# ?ъ슜踰? snowpost-activate <由대━???대쫫>
set -euo pipefail
APP=/var/www/snowpost
REL="${1:?由대━???대쫫???꾩슂?댁슂}"
[[ "$REL" =~ ^[A-Za-z0-9._-]+$ ]] || { echo "?섎せ??由대━???대쫫"; exit 1; }
NEW="$APP/releases/$REL"
[[ -f "$NEW/server.js" ]] || { echo "server.js 媛 ?놁뼱?? $NEW"; exit 1; }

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
  echo "??踰꾩쟾???묐떟?섏? ?딆븘?? ?댁쟾 踰꾩쟾?쇰줈 ?섎룎由쎈땲??"
  if [[ -n "$PREV" && -d "$PREV" ]]; then
    ln -sfn "$PREV" "$APP/current.tmp"
    mv -T "$APP/current.tmp" "$APP/current"
    sudo /bin/systemctl restart snowpost.service
  fi
  exit 1
fi

# 理쒓렐 5媛?踰꾩쟾留??④꺼??cd "$APP/releases"
ls -1dt */ | tail -n +6 | xargs -r rm -rf --
echo "諛고룷 ?꾨즺: $REL"
ACT
chmod 755 /usr/local/bin/snowpost-activate

# deploy ?ъ슜?먮뒗 ???쒕퉬???ъ떆?묐쭔 鍮꾨?踰덊샇 ?놁씠 ?덉슜
cat > /etc/sudoers.d/snowpost <<'SUDO'
deploy ALL=(root) NOPASSWD: /bin/systemctl restart snowpost.service
SUDO
chmod 440 /etc/sudoers.d/snowpost
visudo -cf /etc/sudoers.d/snowpost >/dev/null

echo "==> Caddy (HTTPS ?먮룞 諛쒓툒)"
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

echo "==> 諛⑺솕踰?/ ?먮룞 蹂댁븞 ?낅뜲?댄듃"
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable
systemctl enable --now fail2ban
dpkg-reconfigure -f noninteractive unattended-upgrades || true

cat <<DONE

?ㅼ젙???앸궗?댁슂. (泥?諛고룷媛 ?щ씪媛湲??꾩뿉???ъ씠?멸? 502 ?ㅻ쪟濡?蹂댁씠??寃??뺤긽?댁뿉??
?ㅼ쓬: GitHub ??μ냼 Secrets 瑜??ｊ퀬 main ???몄떆?섏꽭?? (deploy/README.md 李멸퀬)
DONE
