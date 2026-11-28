# Theo dõi Máy Chủ Mới — Đấu La Đại Lục 3D (`nap.funtap.games`)

Web frontend + hệ thống tự động kiểm tra danh sách **Máy chủ** tại `https://nap.funtap.games/dauladailuc3d`, lưu lịch sử ngày ra mắt bằng file JSON (`data/servers.json`) và tự động gửi thông báo về **Telegram** khi có server mới.

## Kiến trúc 100% Miễn phí (Không cần Database)

- **Vercel (Free)**: Host giao diện Web Dashboard (`public/`) và 2 Serverless API (`/api/history`, `/api/check`).
- **GitHub Actions (Free)**: Chạy tự động mỗi **10 phút** (`scripts/check-servers.js`), kiểm tra server mới, gửi thông báo Telegram và tự động commit cập nhật `data/servers.json`.
- **JSON Storage**: Lưu lịch sử trực tiếp trong `data/servers.json` ngay trên GitHub repo.

---

## 1. Tạo Telegram Bot & lấy Chat ID

1. Nhắn tin cho `@BotFather` trên Telegram -> gửi `/newbot` -> nhận `TELEGRAM_BOT_TOKEN`.
2. Thêm bot vào **Channel** (cấp quyền Admin đăng bài) hoặc **Group** cần nhận thông báo.
3. Lấy `TELEGRAM_CHAT_ID`:
   - Gửi 1 tin nhắn bất kỳ vào channel/group.
   - Mở trình duyệt tới `https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/getUpdates` để xem `chat.id` (thường bắt đầu bằng `-100...`).

---

## 2. Chạy thử trên máy cá nhân (Local)

```bash
cp .env.example .env
# Điền TELEGRAM_BOT_TOKEN và TELEGRAM_CHAT_ID vào file .env

# Chạy kiểm tra 1 lần & cập nhật data/servers.json
npm run check

# Chạy giao diện web local tại http://localhost:3000
npm run dev
```

---

## 3. Deploy miễn phí lên GitHub + Vercel

1. **Đẩy code lên GitHub** (Public repo được miễn phí GitHub Actions không giới hạn phút).
2. **Cấu hình GitHub Secrets** (`Settings -> Secrets and variables -> Actions -> New repository secret`):
   - `TELEGRAM_BOT_TOKEN`: Token của bot.
   - `TELEGRAM_CHAT_ID`: ID kênh/nhóm Telegram.
   - *(API `https://nap.funtap.games/api/funtap/games/1195/servers` đã được cấu hình mặc định sẵn trong code, không cần điền thêm trừ khi Funtap đổi endpoint)*.
3. **Kết nối Vercel**:
   - Vào [vercel.com](https://vercel.com) -> **Add New Project** -> chọn repo GitHub vừa tạo -> bấm **Deploy**.
   - Trong Vercel Project Settings -> **Environment Variables**, thêm các biến `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` (và `FUNTAP_API_URL` nếu có) để nút **"Kiểm tra ngay"** trên web hoạt động đầy đủ.
