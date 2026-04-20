# Prompt: Add a Frontend Feature

Dùng prompt này để thêm tính năng mới vào frontend (React + Vite + TailwindCSS).

---

## Prompt

```
Tôi có React frontend (Vite + TailwindCSS) trong thư mục frontend/ của project Expense Management.

Stack:
- React 18 + Vite
- TailwindCSS (utility-first, KHÔNG dùng component library)
- react-icons — dùng BsXxx từ bootstrap-icons
- axios client: src/config/axiosClient.js (base URL → gateway localhost:8080, tự gắn Bearer token)
- Auth: JWT trong localStorage key "user" → { id, email, name, token }
- Routing: React Router v6 tại src/routes/AppRoutes.jsx
- Layout: src/components/MainLayout.jsx (Sidebar + Header + PrivateRoute)

Cấu trúc:
  src/
    pages/          → Mỗi page là 1 component lớn (Transactions.jsx, Budget.jsx, ...)
    components/     → Shared components (Header, Sidebar, NotificationPanel, ...)
    config/         → Service clients: axiosClient.js, authService.js, transactionService.js,
                      aiService.js, notificationService.js
    hooks/          → Custom hooks
    routes/         → AppRoutes.jsx

API Gateway tại localhost:8080:
  /api/auth/*            → identity-service (login, register, logout, profile)
  /api/transactions/*    → transaction-service (CRUD + /balance)
  /api/categories/*      → transaction-service (default + user categories)
  /api/budgets/*         → budget-service (CRUD budgets)
  /api/ai/*              → ai-service (chat, analyze, predict, categorize, history)
  /api/reports/*         → report-service (monthly summary, export)
  /api/notifications/*   → notification-service (list, mark read)

Style conventions:
  - Primary: #4F6EF7
  - Card: rounded-xl border border-gray-100 shadow-sm bg-white p-4
  - Text body: text-gray-700 text-[14px]
  - Muted: text-gray-500 text-[12px]
  - Heading: font-bold text-gray-700 text-[13px]
  - Page padding: px-6 py-5
  - Các con số tiền VND: Number(amount).toLocaleString("vi-VN") + "đ"

Lấy user_id: const user = JSON.parse(localStorage.getItem("user") || "{}"); const userId = user.id;

Yêu cầu: Thêm tính năng [FEATURE_NAME]:
[MÔ TẢ CHI TIẾT TÍNH NĂNG]

Hãy:
1. Tạo/cập nhật page tại src/pages/[PageName].jsx
2. Thêm/cập nhật service client nếu cần: src/config/[service].js
3. Cập nhật src/components/Sidebar.jsx nếu cần menu mới
4. Cập nhật src/routes/AppRoutes.jsx nếu cần route mới
5. Dùng TailwindCSS thuần — không import thêm CSS framework
6. Dùng react-icons (BsXxx) cho icon
7. Loading state: spinner hoặc skeleton
8. Error state: thông báo tiếng Việt rõ ràng

Response format của backend (Node services):
  { success: true, data: { ... } }     → lấy res.data.data
  { success: false, error: "message" } → handle error

Response format của backend (Spring Boot services):
  Trực tiếp JSON object hoặc array    → lấy res.data
```

---

## Ví dụ thực tế

```
Yêu cầu: Thêm tính năng Export báo cáo CSV

Thêm nút "Xuất CSV" ở góc trên phải trang Transactions (src/pages/Transactions.jsx).
Khi click → gọi GET /api/reports/export?user_id=...&format=csv&month=...&year=...
→ trigger download file.
Nút style: px-4 py-2 rounded-full bg-indigo-500 text-white text-[13px].
Show toast "Đang tải..." trong khi chờ, "Thành công!" sau khi download.
```

---

## Pitfalls thường gặp — nhắc AI khi cần

| Vấn đề | Nguyên nhân | Fix |
|---|---|---|
| Render `[object Object]` | `res.data` là object nhưng dùng như string | Dùng đúng field: `res.data.summary`, `res.data.highlights` |
| Không có dữ liệu | Quên truyền `user_id` trong request | Kiểm tra `getUserId()` trả về đúng |
| Số tiền không format | Dùng số nguyên trực tiếp | `.toLocaleString("vi-VN") + "đ"` |
| API call không có auth | Gọi thẳng axios thay vì axiosClient | Luôn import từ `src/config/axiosClient.js` |
| Budget API trả lỗi | budget-service dùng binary(16) UUID | API đã xử lý — chỉ cần truyền UUID string bình thường qua gateway |
