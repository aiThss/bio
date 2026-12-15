# HANDOFF — aiThss Bio Flagship (`danhthai.id.vn`)
Updated: 2026-12-16 by Antigravity

## 1. Goal (user's words, verbatim checklist)
- [x] clear sạch sẽ data, xóa code cũ trên repo `github.com/aiThss/bio` (xóa `_legacy_tools`, `public/`, `server.js`, `data/` cũ; auto-backup & reset v1 → v2 trên volume Dokploy)
- [x] search các design đang hot, build lại UX/UI Obsidian Liquid Glass + Frost Light toggle + Seasonal Aura 12 tháng, font thương mại uy tín (`Plus Jakarta Sans` + `Be Vietnam Pro` + `JetBrains Mono`)
- [x] tổng hợp thông tin thực tế: **Nguyễn Danh Thái** (`aiThss` / `@aithss`), Techcombank (`TCB`) STK `88368686899999`, GitHub/Telegram/Email, kèm 5 trang HTML/SPA giới thiệu sản phẩm `/p/:slug` (`couple.io.vn`, `finance.aiths.cloud`, `Learn-eng`, `oneplus.aiths.cloud`, `aiths-manager`)
- [x] tham khảo & port trực tiếp các button từ `lucianlabs.dev` (`#001`, `#002`, `#007`, `#008`, `#009`, `#070`) và `uiverse.io` (`elijahgummer_angry-quail-96`, `elijahgummer_kind-pig-24`, `JkHuger_itchy-turtle-45`)
- [x] list nhạc set theo 12 tháng × 5 bài/tháng = 60 bài xác minh 100% YouTube oEmbed (Tháng 12 Giáng sinh: Last Christmas, Snowman, All I Want For Christmas Is You, Santa Tell Me, Mistletoe), YouTube IFrame Glass Pill + hỗ trợ MP3
- [x] tích hợp toàn bộ trang quản trị Bio vào `https://admin.aiths.cloud/bio` (`d:\memory\admin-hub`), bỏ `/admin` PIN cũ, xác thực HS256 JWT qua `BIO_HUB_SECRET`
- [x] tối ưu cho cả mobile (320px–1440px, safe-area iOS, 0 tràn ngang, PWA)
- [x] push code mới lên GitHub, đồng bộ secret & deploy mới cả `danhthai.id.vn` (Dokploy) lẫn `admin.aiths.cloud` (Cloudflare Workers), kèm file `.bat` one-click

## 2. Current state
- **Production Bio**: `https://danhthai.id.vn` (Dokploy compose `bot-bio-uo4pkr` trên VPS `149.118.46.249`, cổng `3000`, volume `bio_data:/app/data`, đã xác minh `GET /api/health` HTTP 200 `schemaVersion: 2`, `hubConfigured: true`).
- **Production Admin**: `https://admin.aiths.cloud/bio` (Cloudflare Worker `admin-hub`, version `e2534da1-fa8b-4397-9989-adcadc8809f6`, đã đồng bộ `BIO_HUB_SECRET` và xác minh HS256 JWT handshake HTTP 200).
- **Tests**: `npm run typecheck` (0 errors), `npm run build` (OK), `npm test` (7/7 pass), `npm run verify:music` (60/60 pass), Browser audit Desktop 1440px + Mobile 375px (0 console errors, 0 overflow).

## 3. Next steps
- Không còn hạng mục dang dở. Để sửa nội dung/nhạc/sản phẩm sau này, truy cập trực tiếp `https://admin.aiths.cloud/bio`.

## 4. Decisions & assumptions
- Route `/admin` trên `danhthai.id.vn` redirect 302 về `https://admin.aiths.cloud/bio`.
- Bản sao cục bộ của `BIO_HUB_SECRET` được lưu gitignored tại `d:\memory\bio\.local\dokploy-bio-hub-secret.txt`.

## 5. How to build / test / ship
- Chạy local 1-click: `chay_bio_local.bat`
- Deploy 1-click (Bio GitHub + Dokploy VPS + `admin.aiths.cloud`): `deploy_bio_va_admin.bat`
- Lệnh thủ công:
  ```powershell
  Set-Location d:\memory\bio
  npm run typecheck
  npm run build
  npm test
  npm run verify:music
  ```

## 6. Gotchas
- Trên VPS `149.118.46.249`, service Dokploy `cmp_bot_bio_000000001` là `raw compose` tại `/etc/dokploy/compose/bot-bio-uo4pkr/code/docker-compose.yml` build từ `/opt/apps/bot-bio`.
- Tuyệt đối không commit `.local/` hay `BIO_HUB_SECRET` lên Git.

## 7. File map
- `server/index.mjs`, `server/auth.mjs`, `server/store.mjs`, `server/routes/{public,hub}.mjs`: Backend Express 5 + HS256 JWT + auto-reset schema v2.
- `src/components/lucian/*`, `src/components/uiverse/*`: Bộ nút & toast port chuẩn MIT từ LucianLabs và Uiverse.
- `src/components/{BioHomeView,ProductShowcasePage,MonthlyMusicDock,SeasonalCanvas,Modals}.tsx`: Giao diện Obsidian Liquid Glass, trang `/p/:slug`, trình phát nhạc 12 tháng, VietQR Techcombank.
- `default-data.json`: Dữ liệu sạch v2 + 60 bài hát đã xác minh YouTube oEmbed.
