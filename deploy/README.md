# 내 서버로 자동 배포하기

`main` 에 푸시하면 GitHub Actions 가 린트 → 타입 검사 → 빌드 → 서버 업로드 → 교체까지 해요.
새 버전이 응답하지 않으면 **자동으로 이전 버전으로 돌아가요.**

```
푸시 → GitHub Actions(빌드) → SSH 로 서버에 업로드 → 새 버전으로 교체 → 확인 → (실패 시 복구)
```

## 1. 도메인과 서버 준비 (직접)

1. **도메인 구매** (가비아, 후이즈, Cloudflare Registrar 등)
2. **서버 1대 생성** — Ubuntu 24.04, 1GB RAM 이상, 서울 리전 권장 (AWS Lightsail, Vultr, Naver Cloud 등)
3. 서버의 **공인 IP** 를 확인하고, 도메인 DNS 에 **A 레코드** 두 개를 추가해요.
   - `@` (example.com) → 서버 IP
   - `www` → 서버 IP

## 2. 배포용 SSH 키 만들기 (내 컴퓨터, PowerShell)

```powershell
ssh-keygen -t ed25519 -f $HOME\.ssh\snowpost_deploy -C "github-deploy" -N '""'
Get-Content $HOME\.ssh\snowpost_deploy.pub
```

- `snowpost_deploy.pub` (공개키) → 서버 설정에 넣어요.
- `snowpost_deploy` (개인키) → GitHub Secret 에만 넣고, 다른 곳에 올리거나 채팅에 붙이지 마세요.

## 3. 서버 첫 설정 (서버에서 한 번만)

서버에 SSH 로 접속해서 (root 또는 sudo 가능한 계정):

```bash
curl -fsSLO https://raw.githubusercontent.com/MinseoK1m/snowpost/main/deploy/setup-server.sh
sudo bash setup-server.sh example.com "ssh-ed25519 AAAA...(위에서 출력된 공개키 전체)"
```

`example.com` 은 실제 도메인으로 바꿔요. DNS 가 서버 IP 를 가리키고 있어야 HTTPS 인증서가 자동으로 발급돼요.

## 4. GitHub 에 값 넣기

저장소 → **Settings → Secrets and variables → Actions**

**Secrets** (비공개)

| 이름 | 값 |
|---|---|
| `SSH_HOST` | 서버 IP (또는 도메인) |
| `SSH_KEY` | 개인키 파일 `snowpost_deploy` 의 내용 전체 |
| `SSH_KNOWN_HOSTS` | 아래 명령의 출력 |

```powershell
ssh-keyscan -t ed25519 서버IP
```

**Variables** (공개돼도 되는 값 — 브라우저에 어차피 노출되는 값이에요)

| 이름 | 값 |
|---|---|
| `SITE_URL` | `https://example.com` |
| `SUPABASE_URL` | `.env.local` 의 `NEXT_PUBLIC_SUPABASE_URL` 값 |
| `SUPABASE_PUBLISHABLE_KEY` | `.env.local` 의 `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` 값 |

> Supabase **secret(service_role) 키는 절대 넣지 않아요.** 이 앱은 publishable 키만 써요.

## 5. 첫 배포

`main` 에 푸시하면 자동으로 시작돼요. 저장소의 **Actions** 탭에서 진행을 볼 수 있어요.
(처음에는 Actions 탭의 `Deploy` → **Run workflow** 로 직접 눌러도 돼요.)

## 6. 도메인을 바꾼 뒤 한 번 할 일

- **Supabase** → Authentication → URL Configuration: Site URL 과 Redirect URLs 에 `https://example.com`, `https://example.com/auth/callback` 추가
- **카카오 개발자** → 내 애플리케이션 → 플랫폼(Web) 에 `https://example.com` 추가
- 카톡 미리보기 캐시: 카카오 디버거에서 새 주소 스크랩

## 문제가 생겼을 때 (서버에서)

```bash
sudo systemctl status snowpost        # 앱 상태
sudo journalctl -u snowpost -n 100    # 앱 로그
sudo systemctl status caddy           # HTTPS/프록시 상태
ls -l /var/www/snowpost/current       # 지금 어떤 버전이 올라가 있는지
```

이전 버전으로 수동 복구: `snowpost-activate <릴리스 폴더 이름>` (`/var/www/snowpost/releases/` 안의 폴더)
