# Transaction Service

Service cốt lõi của hệ thống Expense Management — quản lý toàn bộ giao dịch thu/chi và danh mục của người dùng.

## Overview

**Business Domain:** Quản lý giao dịch tài chính cá nhân.

**Operations:**
- Tiếp nhận request từ Gateway (đã xác thực JWT).
- Thực hiện CRUD giao dịch và danh mục.
- Tính toán tổng thu/chi/số dư theo bộ lọc.
- Publish event Kafka (`transaction.created`) để thông báo cho các service khác.
- Seed danh mục mặc định (10 categories) khi DB còn trống.

## Tech Stack

| Component | Choice |
|---|---|
| Language | **Node.js** (v20-alpine) |
| Framework | Express 4 |
| Database | MySQL 8.0 (`transaction_db`) |
| ORM | Sequelize 6 |
| Validation | Joi |
| Messaging | Kafka (producer — publish `transaction.created`) |
| Libraries | mysql2, jsonwebtoken, kafkajs, helmet, morgan |

## API Endpoints

### 1. System
| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Kiểm tra trạng thái service |

### 2. Categories
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/categories` | — | Lấy danh sách category (`?type=income\|expense`) |
| GET | `/categories/:id` | — | Lấy chi tiết một category |
| POST | `/categories` | — | Tạo category tùy chỉnh |
| PUT | `/categories/:id` | — | Cập nhật category |
| DELETE | `/categories/:id` | — | Xóa category |

### 3. Transactions
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/transactions` | JWT | Lấy danh sách giao dịch (filter + pagination) |
| GET | `/transactions/balance` | JWT | Tổng thu, tổng chi, số dư |
| GET | `/transactions/:id` | JWT | Lấy chi tiết một giao dịch |
| POST | `/transactions` | JWT | Tạo giao dịch mới |
| PUT | `/transactions/:id` | JWT | Cập nhật giao dịch |
| DELETE | `/transactions/:id` | JWT | Xóa giao dịch |

**Query params cho GET /transactions:**
| Param | Type | Mô tả |
|---|---|---|
| `type` | `income` \| `expense` | Lọc theo loại |
| `category_id` | UUID | Lọc theo danh mục |
| `start_date` | YYYY-MM-DD | Từ ngày |
| `end_date` | YYYY-MM-DD | Đến ngày |
| `search` | string | Tìm theo mô tả (LIKE) |
| `limit` | integer | Số bản ghi / trang (mặc định: 20) |
| `offset` | integer | Bỏ qua N bản ghi đầu (mặc định: 0) |

### Sample Request & Response

**POST /transactions**
```json
// Request (Authorization: Bearer <TOKEN>)
{
  "category_id": "815af0ad-7bfc-4467-aea1-23ba35dee6d6",
  "type": "expense",
  "amount": 150000,
  "currency": "VND",
  "description": "Ăn trưa văn phòng",
  "transaction_date": "2026-04-20",
  "payment_method": "cash"
}

// Response 201
{
  "success": true,
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "type": "expense",
    "amount": "150000.00",
    "currency": "VND",
    "description": "Ăn trưa văn phòng",
    "transaction_date": "2026-04-20",
    "payment_method": "cash",
    "category": { "id": "uuid", "name": "Food & Drink", "icon": "🍔", "color": "#FF6B6B", "type": "expense" }
  }
}
```

**GET /transactions/balance**
```json
// Response 200
{
  "success": true,
  "data": {
    "income": 26000000,
    "expense": 12240000,
    "balance": 13760000
  }
}
```

**GET /transactions** (paginated)
```json
// Response 200
{
  "success": true,
  "data": { "rows": [...], "count": 25, "limit": 20, "offset": 0 }
}
```

## Data Models

**Category**
| Field | Type | Mô tả |
|---|---|---|
| `id` | UUID (PK) | |
| `user_id` | UUID, nullable | NULL = danh mục mặc định |
| `name` | VARCHAR(100) | |
| `icon` | VARCHAR(50) | |
| `color` | VARCHAR(7) | Mã hex |
| `type` | ENUM(income, expense) | |
| `is_default` | TINYINT(1) | 1 = danh mục hệ thống, không xóa được |

**Transaction**
| Field | Type | Mô tả |
|---|---|---|
| `id` | UUID (PK) | |
| `user_id` | UUID | |
| `category_id` | UUID (FK → categories) | |
| `type` | ENUM(income, expense) | |
| `amount` | DECIMAL(15,2) | |
| `currency` | VARCHAR(3) | Mặc định: VND |
| `description` | TEXT | |
| `transaction_date` | DATE | |
| `payment_method` | ENUM(cash, card, bank, e_wallet) | Mặc định: cash |
| `note` | TEXT | |

## Project Structure

```
transaction-service/
├── src/
│   ├── index.js                          # Express app — sync DB, seed, start server
│   ├── routes/
│   │   ├── health.routes.js              # GET /health
│   │   ├── category.routes.js            # CRUD /categories
│   │   └── transaction.routes.js         # CRUD /transactions
│   ├── controllers/
│   │   ├── category.controller.js        # getAll, getById, create, update, remove
│   │   └── transaction.controller.js     # getAll, getById, getBalance, create, update, remove
│   ├── models/
│   │   ├── Category.js                   # Sequelize model
│   │   ├── Transaction.js                # Sequelize model (belongsTo Category)
│   │   └── index.js                      # Export db object
│   ├── seeders/
│   │   └── defaultCategories.js          # Seed 10 default categories nếu DB trống
│   ├── middlewares/
│   │   ├── authMiddleware.js             # Verify JWT → req.userId
│   │   ├── validate.js                   # Joi validation middleware
│   │   └── errorHandler.js              # Global error handler
│   ├── validators/
│   │   ├── category.validator.js         # Joi schemas cho category
│   │   └── transaction.validator.js      # Joi schemas cho transaction
│   ├── kafka/
│   │   └── producer.js                  # Publish transaction.created event
│   ├── config/
│   │   └── database.js                  # Sequelize + MySQL config
│   └── utils/
│       └── response.js                  # success(), error(), paginated() helpers
├── Dockerfile
├── package.json
└── readme.md
```

## Inter-service Calls

Service này **không** chủ động gọi service khác. Các service khác gọi vào đây:

| Caller | Endpoint được gọi | Mục đích |
|---|---|---|
| ai-service | `GET /transactions` | Lấy dữ liệu cho AI phân tích |
| ai-service | `GET /transactions/balance` | Lấy số dư cho AI |
| report-service | `GET /transactions` | Tổng hợp báo cáo |

Request từ internal service dùng header `x-internal-secret` thay JWT.

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `PORT` | Cổng chạy service | `5000` |
| `DB_HOST` | MySQL host | `mysql` |
| `DB_PORT` | MySQL port | `3306` |
| `DB_NAME` | Tên database | `transaction_db` |
| `DB_USER` | MySQL user | `admin` |
| `DB_PASS` | MySQL password | `changeme` |
| `JWT_SECRET` | Dùng để verify JWT từ identity-service | _(từ .env chung)_ |
| `KAFKA_BROKERS` | Kafka broker | `kafka:9092` |

## Running Locally

```bash
# Từ project root — chạy toàn bộ stack
docker compose up --build

# Rebuild riêng service này
docker compose up --build -d transaction-service

# Xem logs
docker compose logs -f transaction-service
```

## Testing

```bash
# Health check
curl http://localhost:8080/api/transactions/health

# Lấy danh mục
curl http://localhost:8080/api/categories

# Lấy danh mục expense
curl "http://localhost:8080/api/categories?type=expense"

# Tạo giao dịch
curl -X POST http://localhost:8080/api/transactions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{
    "category_id": "<CATEGORY_ID>",
    "type": "expense",
    "amount": 150000,
    "description": "Ăn trưa văn phòng",
    "transaction_date": "2026-04-20",
    "payment_method": "cash"
  }'

# Lấy số dư
curl http://localhost:8080/api/transactions/balance \
  -H "Authorization: Bearer <TOKEN>"

# Lấy giao dịch với filter
curl "http://localhost:8080/api/transactions?type=expense&limit=10&offset=0" \
  -H "Authorization: Bearer <TOKEN>"
```

## Notes

- Sequelize tự động tạo/sync bảng khi khởi động (`alter: false`).
- 10 danh mục mặc định được seed tự động nếu bảng `categories` trống (`is_default=1`).
- Danh mục mặc định (`is_default=1`) không thể bị xóa hoặc sửa bởi user.
- Khi tạo transaction mới, sự kiện `transaction.created` được publish lên Kafka để notification-service xử lý.

Full API specification: `docs/api-specs/transaction-service.yaml`

## Tech Stack

- **Language:** Node.js
- **Framework:** Express.js
- **Database:** MySQL
- **ORM:** Sequelize
- **Validation:** Joi

## API Endpoints

### 1. System
| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Application health check |

### 2. Categories
| Method | Endpoint | Description |
|---|---|---|
| GET | `/categories` | List categories (filter: `?type=income` or `expense`) |
| POST | `/categories` | Create a custom category |
| PUT | `/categories/:id` | Update a custom category |
| DELETE | `/categories/:id` | Delete a custom category |

### 3. Transactions
| Method | Endpoint | Description |
|---|---|---|
| GET | `/transactions` | List transactions |
| GET | `/transactions/:id` | Get transaction details |
| POST | `/transactions` | Create a transaction |
| PUT | `/transactions/:id` | Update a transaction |
| DELETE | `/transactions/:id` | Delete a transaction |
| GET | `/transactions/balance` | Get total income, expense, and balance |

**Transaction Filters & Pagination (Query Params):**
- `type`: income or expense
- `category_id`: UUID
- `user_id`: UUID
- `start_date`: YYYY-MM-DD
- `end_date`: YYYY-MM-DD
- `limit`: Default 20
- `offset`: Default 0

## Data Models

**Category**
- `id` (UUID, Primary Key)
- `user_id` (UUID, Nullable for default categories)
- `name` (String, Max 100)
- `icon` (String, Max 50)
- `color` (String, Hex format)
- `type` (Enum: income, expense)
- `is_default` (Boolean)

**Transaction**
- `id` (UUID, Primary Key)
- `user_id` (UUID)
- `category_id` (UUID, Foreign Key)
- `type` (Enum: income, expense)
- `amount` (Decimal)
- `currency` (String, default: VND)
- `description` (Text)
- `transaction_date` (Date)
- `payment_method` (Enum: cash, card, bank, e_wallet)
- `note` (Text)

## Setup and Run

1. Install dependencies:
   ```bash
   yarn install
   ```

2. Make sure the MySQL database is running (configured via the main `docker-compose.yml`), then configure the `.env` file based on `.env.example`.

3. Start the development server:
   ```bash
   yarn dev
   ```

## Notes
- Sequelize automatically synchronizes the database tables on startup.
- Default categories are seeded automatically if the categories table is empty.
- Default categories cannot be modified or deleted by users.
