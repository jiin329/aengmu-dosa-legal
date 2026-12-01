# 앵무도사 공개 문서 (게시 전용)

앱스토어 심사자와 이용자가 로그인 없이 여는 정책·지원 페이지입니다. `public/` 폴더를 Cloudflare 로 게시합니다.

게시 주소: **https://angmudosa.exiteam.app**

**이 저장소에서는 문구를 고치지 않습니다.** 원문과 생성기는 앱 레포에 있습니다.

| 주소 | 내용 | 원문 (앱 레포) |
|---|---|---|
| `/privacy.html` | 개인정보처리방침 | `docs/legal/개인정보처리방침_v1.0.md` |
| `/terms.html` | 서비스 이용약관 | `docs/legal/이용약관_v1.0.md` |
| `/support.html` | 지원 안내 | `docs/support/지원_안내_v0.1.md` |
| `/ai-notice.html` | AI 이용 안내 및 면책 고지 | `docs/legal/AI_면책문구_v1.0.md` |
| `/app-ads.txt` | AdMob 승인 판매자 파일 | 이 저장소의 `public/app-ads.txt` |

## 문서를 고칠 때

```bash
# 앱 레포에서
#   1) docs/legal/*.md, docs/support/*.md 를 고친다
node scripts/build-legal-site.mjs                  # public-site/site 다시 생성
node scripts/build-legal-site.mjs --require-final  # 미확정 값이 남아 있으면 실패

# 이 저장소에서
node sync.mjs <앱 레포 경로>                         # public/ 으로 가져오기 (확정본만)
node sync.mjs <앱 레포 경로> --allow-draft           # 초안도 가져오기 (미리보기용)
```

`sync.mjs` 는 앱 레포의 `public-site/site/` 를 `public/` 으로 복사하고, 더 이상 없는 페이지를 지웁니다. `_headers` 와 `app-ads.txt` 는 건드리지 않습니다.

## 이 저장소에만 있는 파일

- `public/_headers` : Cloudflare 보안 헤더
- `wrangler.jsonc` : Cloudflare 배포 설정 (`public/` 을 정적 사이트로 올림)
- `public/app-ads.txt` : AdMob 게시자 ID 가 정해지면 아래 한 줄로 만듭니다. `pub-` 뒤는 AdMob 콘솔 > 설정의 게시자 ID 입니다.

  ```
  google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0
  ```

## Cloudflare 게시

저장소 루트의 `wrangler.jsonc` 가 `public/` 폴더를 정적 사이트로 올리도록 정해 둡니다. 빌드 단계는 없습니다.

1. Cloudflare 대시보드 > Workers & Pages > Create 에서 GitHub 저장소 가져오기를 고르고 **`aengmu-dosa-legal`** 을 선택한다
   (앱 저장소 `aengmu-dosa` 가 아니다).
2. 설정은 기본값 그대로 둔다. Build command 는 비우고, Deploy command 는 `npx wrangler deploy`.
3. 배포가 끝나면 Settings > Domains & Routes 에서 Custom domain 으로 `angmudosa.exiteam.app` 을 추가한다.
   `exiteam.app` 이 같은 Cloudflare 계정에 있으면 DNS 레코드와 인증서는 자동으로 만들어진다.
4. 로그아웃 상태의 모바일 브라우저에서 `/privacy.html`, `/terms.html`, `/support.html`, `/app-ads.txt` 가 HTTPS 로 열리는지 확인한다.

`wrangler.jsonc` 없이 배포하면 `npx wrangler deploy` 가 "Missing entry-point" 로 실패한다(2026-12-01 첫 배포에서 겪음).

Cloudflare 는 `/privacy.html` 을 `/privacy` 로 넘겨 줍니다. 앱이 `.html` 주소를 열어도 그대로 열립니다.

## 게시한 뒤 맞춰야 하는 곳

- 앱 `EXPO_PUBLIC_LEGAL_BASE_URL` 에 `https://angmudosa.exiteam.app` 을 넣고 다시 빌드한다.
- App Store Connect: 개인정보처리방침 URL `https://angmudosa.exiteam.app/privacy.html`, 지원 URL `https://angmudosa.exiteam.app/support.html`, 마케팅 URL `https://angmudosa.exiteam.app`.
- `app-ads.txt` 는 마케팅 URL 의 호스트에서 읽힌다. AdMob 은 하위 도메인 한 단계까지 먼저 확인하므로 `https://angmudosa.exiteam.app/app-ads.txt` 에 두면 된다(없으면 `exiteam.app/app-ads.txt` 를 본다).
- AdMob 콘솔에서 app-ads.txt 확인 상태를 본다. 반영에 24시간 이상 걸릴 수 있다.
