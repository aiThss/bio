# HANDOFF — aiThss Bio Flagship (`danhthai.id.vn`)
Updated: 2026-12-16 by Antigravity

## 1. Goal (user's words, verbatim checklist)
- [x] clear sạch sẽ data, xóa code cũ trên local repo `d:\memory\bio`
- [ ] search các design đang hot, rồi build lại với uxui xịn xò, có liquid glass, font chữ hiện đại, thương mại, uy tín (Obsidian Liquid Glass + Frost Light toggle + Seasonal Aura)
- [ ] tổng hợp thông tin thực: Nguyễn Danh Thái (`aiThss` / `@aithss`), Techcombank STK `88368686899999`, GitHub/Telegram/Email, vài repo công khai + trang giới thiệu/quảng cáo `/p/:slug` cho các dự án đang chạy (`couple.io.vn`, `finance.aiths.cloud`, `Learn-eng`, `oneplus.aiths.cloud`, `aiths-manager`)
- [ ] tham khảo các button trên `lucianlabs.dev` (#001, #002, #007, #008, #009, #070) và `uiverse.io` trước khi tự vẽ svg
- [ ] list nhạc set theo 12 tháng, mỗi tháng 5 bài hợp vibe (60 bài xác minh YouTube oEmbed, tháng 12 Giáng sinh, YouTube IFrame Glass Pill + hỗ trợ MP3)
- [ ] tích hợp trang quản trị Bio vào `admin.aiths.cloud` (`d:\memory\admin-hub`), bỏ trang `/admin` PIN cũ, dùng HS256 JWT qua `BIO_HUB_SECRET`
- [ ] tối ưu cho cả mobile (320px–1440px, safe-area, 60fps, PWA)
- [ ] push code mới lên `github.com/aithss/bio`, đồng bộ `BIO_HUB_SECRET`, deploy mới cả `danhthai.id.vn` (Dokploy) và `admin.aiths.cloud` (Cloudflare Workers), tạo file `.bat` one-click

## 2. Current state
- Đã dọn sạch toàn bộ mã nguồn cũ và `_legacy_tools` (~37MB).
- Đã khởi tạo `package.json`, `tsconfig.json`, `vite.config.ts`, `.gitignore`.
- Đang cài đặt dependencies và tải/port các nút chuẩn từ `lucianlabs.dev` + `uiverse.io`.

## 3. Next steps
1. `npm install` trong `d:\memory\bio`.
2. Xác minh YouTube oEmbed cho 60 bài hát (12 tháng × 5 bài) và tạo `default-data.json` v2.
3. Xây dựng Backend Express v2 (`server/`) + `Dockerfile` + unit tests (`test/api.test.mjs`).
4. Xây dựng Frontend Obsidian Liquid Glass + Seasonal Aura + Lucian/Uiverse buttons + Product Showcase `/p/:slug` + Monthly Music Dock.
5. Kiểm thử tự động + trình duyệt (1440px & 375px, Light/Dark).
6. Tích hợp `proxy-bio.ts` + `BioWorkspace.tsx` vào `d:\memory\admin-hub` và kiểm thử build/test.
7. Tạo file `.bat` one-click, push GitHub, đồng bộ `BIO_HUB_SECRET`, deploy `admin.aiths.cloud` và rebuild `danhthai.id.vn` trên Dokploy.
8. Xác minh production live và viết `walkthrough.md`.

## 4. Decisions & assumptions
- Domain Bio: `https://danhthai.id.vn` (Dokploy Docker container, cổng 3000, volume `/app/data`).
- Auto-clear data cũ trên Dokploy volume: nếu `/app/data/bio-data.json` thiếu `schemaVersion: 2`, sao lưu thành `bio-data.v1.bak.json` và khởi tạo sạch từ `default-data.json` v2.
- Quản trị hợp nhất tại `https://admin.aiths.cloud/bio` (Cloudflare Zero Trust + Telegram 1-Tap + Passkey); route `/admin` trên `danhthai.id.vn` redirect sang `https://admin.aiths.cloud/bio`.
- VietQR: Techcombank (`TCB`), STK `88368686899999`, chủ TK `NGUYEN DANH THAI`.

## 5. How to build / test / ship
```powershell
Set-Location d:\memory\bio
npm run typecheck
npm run build
npm test
```

## 6. Gotchas
- Tuyệt đối không commit `BIO_HUB_SECRET` hay `.local/` lên Git.
- Giữ nguyên dòng comment MIT License của từng element LucianLabs đã port.
