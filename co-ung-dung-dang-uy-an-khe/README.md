# Cổng ứng dụng Đảng ủy phường An Khê - Tp Đà Nẵng

MVP web app nội bộ gồm:
- Hệ thống góp ý dự thảo văn bản
- Hệ thống trợ lý AI cho chuyên viên
- Frontend static trong `public/`
- Backend serverless bằng Netlify Functions trong `netlify/functions/`
- Tích hợp Coze thật qua backend trung gian

## 1. Công nghệ sử dụng

- Frontend: HTML, CSS, JavaScript thuần
- Backend: Netlify Functions (Node.js)
- AI: Coze API qua function `ai-chat.js`
- Dữ liệu MVP: mock data trong code, localStorage cho session và dữ liệu phiên demo

## 2. Cấu trúc thư mục

```text
/co-ung-dung-dang-uy-an-khe
  /netlify
    /functions
      ai-chat.js
      auth-login.js
      auth-me.js
      drafts.js
      draft-detail.js
      comments.js
      users.js
      profile.js
      dashboard.js
  /public
    index.html
    style.css
    app.js
    /assets
  netlify.toml
  package.json
  .env.example
  README.md
```

## 3. Tài khoản demo

- `admin / 123456`
- `nguyenvana / 123456`
- `tranthib / 123456`
- `levanhieu / 123456`

## 4. Chạy local

### Bước 1: Cài dependency

```bash
npm install
```

### Bước 2: Tạo file `.env`

Sao chép từ `.env.example`:

```bash
cp .env.example .env
```

Điền giá trị thật:

```env
COZE_API_TOKEN=your_real_coze_api_token
COZE_BOT_ID=your_real_coze_bot_id
```

### Bước 3: Chạy local bằng Netlify CLI

```bash
npm run dev
```

Mặc định truy cập:
- Frontend + Functions qua local dev của Netlify
- Ví dụ: `http://localhost:8888`

## 5. Kiểm tra API local

### Đăng nhập demo

```bash
curl -X POST http://localhost:8888/api/auth-login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"123456"}'
```

### Xem dashboard

```bash
curl http://localhost:8888/api/dashboard \
  -H "Authorization: Bearer demo-token-admin_001"
```

### Test AI chat

```bash
curl -X POST http://localhost:8888/api/ai-chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer demo-token-user_001" \
  -d '{
    "message":"Hãy soạn thông báo họp chi bộ tháng 4",
    "sessionId":"session_001",
    "userId":"user_001",
    "conversationId":"conv_001"
  }'
```

## 6. Deploy lên Netlify

### Bước 1: Đẩy code lên Git

```bash
git init
git add .
git commit -m "Initial MVP"
git branch -M main
git remote add origin <your-repo-url>
git push -u origin main
```

### Bước 2: Kết nối repo với Netlify

- Đăng nhập Netlify
- Chọn **Add new site**
- Chọn repo Git

### Bước 3: Cấu hình build

- **Publish directory**: `public`
- **Functions directory**: `netlify/functions`

Vì đã có `netlify.toml`, Netlify sẽ tự nhận cấu hình.

### Bước 4: Thêm Environment Variables

Tại **Site Settings > Environment Variables**, thêm:

- `COZE_API_TOKEN`
- `COZE_BOT_ID`

### Bước 5: Deploy

Netlify sẽ build và cấp domain `*.netlify.app`

## 7. Ghi chú MVP

- Đây là bản MVP demo nên dữ liệu được mock trong functions/frontend.
- Session dùng `localStorage`.
- Chưa dùng database thật.
- Với production thật, nên bổ sung:
  - JWT hoặc Netlify Identity
  - Database (Postgres/Mongo/Supabase)
  - Audit log thật
  - Phân quyền backend chặt chẽ hơn
  - Lưu lịch sử hội thoại AI trên server
