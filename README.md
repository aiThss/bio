# ⚡ Nguyễn Danh Thái (aiThss) · Flagship Bio & Product Studio

> Website Bio cá nhân thương mại **Obsidian Liquid Glass + Seasonal Aura** cho **`danhthai.id.vn`**, tích hợp hệ sinh thái sản phẩm `/p/:slug`, VietQR Techcombank, trình phát nhạc 12 tháng (60 bài xác minh YouTube oEmbed) và quản trị bảo mật 2 lớp qua **`https://admin.aiths.cloud/bio`**.

## Điểm Nổi Bật

- **Obsidian Liquid Glass & Frost Light Glass**: Kính lỏng đa tầng phản xạ theo con trỏ, hỗ trợ chuyển Sáng/Tối mượt mà, tối ưu mobile-first (320px–1440px, safe-area iOS, PWA).
- **Seasonal Aura 12 Tháng**: Tự động đồng bộ sắc độ kính và hiệu ứng hạt nền nhẹ theo tháng hiện tại (Tháng 12: tuyết mịn & ánh Champagne Giáng sinh), hỗ trợ tắt/bật nhanh & tôn trọng `prefers-reduced-motion`.
- **Nút Tương Tác Chuẩn Tham Khảo**: Port trực tiếp các element từ **Lucian UX/UI Prompt** (`#001`, `#002`, `#007`, `#008`, `#009`, `#070` — MIT License) và **Uiverse.io** (`elijahgummer_angry-quail-96`, `elijahgummer_kind-pig-24`, `JkHuger_itchy-turtle-45`).
- **Trang Giới Thiệu Sản Phẩm (`/p/:slug`)**: Mini-landing thương mại cho **Check IN Love** (`couple.io.vn`), **Túi Nhỏ · Finance** (`finance.aiths.cloud`), **EnglishUp · AI**, **Kho ROM Việt** (`oneplus.aiths.cloud`), **aiths-manager** (Rust/Windows).
- **Trình Phát Nhạc 12 Tháng × 5 Bài**: Liquid Glass Dynamic Pill tích hợp YouTube IFrame API + hỗ trợ MP3, tự nhận tháng hiện tại và chuyển đổi linh hoạt cả 12 tháng.
- **Quản Trị Tập Trung 2FA**: Bỏ hoàn toàn mật khẩu PIN công khai; `/admin` tự chuyển hướng về **`https://admin.aiths.cloud/bio`** (Cloudflare Zero Trust + Telegram 1-Tap + Passkey), giao tiếp bằng HS256 JWT (`BIO_HUB_SECRET`).

## Chạy Cục Bộ (Windows One-Click)

Chạy trực tiếp file **`chay_bio_local.bat`** (tự động build và mở `http://localhost:3000`).

Hoặc qua dòng lệnh:
```bash
npm install
npm run build
npm start
```

## Kiểm Thử Tự Động

```bash
npm run typecheck
npm test
npm run verify:music
```

## Triển Khai (Docker / Dokploy)

Container production dùng multi-stage Node 20 Alpine, lắng nghe cổng `3000` và lưu dữ liệu tại volume `/app/data`:

- Biến môi trường cần thiết trên Dokploy:
  - `PORT=3000`
  - `BIO_HUB_SECRET=<64-char hex secret đồng bộ với admin.aiths.cloud>`
  - `ADMIN_HUB_URL=https://admin.aiths.cloud/bio`
- Khi container v2 khởi động lần đầu với volume dữ liệu cũ (chưa có `schemaVersion: 2`), hệ thống tự động sao lưu file cũ thành `bio-data.v1.bak.*.json` và nạp mới sạch bộ dữ liệu v2.
