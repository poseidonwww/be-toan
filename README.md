# Bé luyện toán

Trang luyện toán lớp 1 chạy tại https://be-toan.htck.workers.dev.

- `public/index.html`: toàn bộ trang (một file HTML tự chứa).
- `src/worker.js`: API đồng bộ tiến độ (`/api/s/MÃ`) và ảnh nền (`/api/bg/MÃ`), lưu trong KV `be-toan-sync`.
- `wrangler.jsonc`: cấu hình Cloudflare Worker `be-toan`.

Mỗi lần đẩy lên nhánh `main`, Cloudflare Workers Builds tự chạy `npx wrangler deploy`.

Cập nhật: kết nối Cloudflare Workers Builds ngày 21/12/2026.
