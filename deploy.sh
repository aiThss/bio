#!/usr/bin/env bash
set -euo pipefail

echo "🚀 Đang cập nhật aiThss Bio v2 (danhthai.id.vn)..."
git pull origin main

if command -v docker >/dev/null 2>&1 && [ -f "docker-compose.yml" ]; then
  docker compose up -d --build
  echo "✅ Đã rebuild & khởi động container Docker trên cổng 3000."
  exit 0
fi

npm ci
npm run build
echo "✅ Đã build xong bản production (chạy: npm start)."
