# SOLEC — 1인 AI 사이트 보안 소개 페이지

AI로 만든 1인 웹/SaaS를 위한 보안 서비스 **소개 랜딩 MVP**.

## 라이브

**https://solec.na7.workers.dev**

## 로컬 실행

브라우저로 `index.html`을 열거나:

```bash
npx --yes serve .
```

## 배포

```bash
npx wrangler deploy
```

Workers Static Assets (`wrangler.jsonc`) 사용.

## 구성

- `index.html` — 랜딩 구조
- `styles.css` — 다크 보안 브리핑 톤 UI
- `app.js` — 의뢰 폼 → mailto
- `wrangler.jsonc` — Cloudflare 배포 설정

## 다음에 하면 좋은 것

1. `hello@example.com` 실제 메일/폼 엔드포인트로 교체
2. 샘플 리포트 PDF 1장 연결
3. 커스텀 도메인 연결 (Workers → Custom Domains)
4. 파일럿 3건 후 패키지 가격 확정
