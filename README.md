# Hệ thống Quản lý Tài chính Cá nhân (Expense Management)

> Hệ thống microservices tự động hóa quy trình theo dõi thu chi, kiểm soát ngân sách và cảnh báo vượt hạn mức cho người dùng cá nhân.

---

## Team Members

| Name | Student ID | Role | Contribution |
|---|---|---|---|
| Nguyễn Viết Quyền | B22DCCN676 | Trưởng nhóm | Phân tích thiết kế hệ thống. Xây dựng API Gateway, AI Service, Transaction Service |
| Nguyễn Tân Thành | B22DCCN796 | Thành viên | Phân tích thiết kế hệ thống. Xây dựng Identity Service, Notification Service, tích hợp Kafka |
| Bùi Văn Hiến | B22DCCN292 | Thành viên | Phân tích thiết kế hệ thống. Xây dựng Budget Service, Report Service |

---

## Business Process

**Domain:** Quản lý tài chính cá nhân (Personal Finance Management)

**Bài toán:** Người dùng gặp khó khăn trong việc theo dõi chi tiêu liên tục và thiếu cơ chế cảnh báo tự động khi mức chi tiêu sắp vượt ngưỡng ngân sách đã đặt ra.

**Quy trình được tự động hóa:** Người dùng thêm một giao dịch chi tiêu → Hệ thống lưu giao dịch, tự động kiểm tra ngân sách theo danh mục → Nếu chi tiêu vượt ngưỡng cảnh báo (ví dụ 80% hạn mức), hệ thống tự động phát thông báo đến người dùng. Ngoài ra, AI Service hỗ trợ phân tích xu hướng chi tiêu và đưa ra gợi ý cải thiện.

**Actor:** Người dùng cá nhân

---

## Architecture

```mermaid
graph LR
    User[Người dùng] --> FE[Frontend\n:3000]
    FE --> GW[API Gateway\n:8080]

    GW --> ID[Identity Service\n:5001]
    GW --> TX[Transaction Service\n:5002]
    GW --> BU[Budget Service\n:5003]
    GW --> RP[Report Service\n:5004]
    GW --> AI[AI Service\n:5005]
    GW --> NT[Notification Service\n:5006]

    TX -->|transaction.created| KF[Kafka]
    KF -->|transaction.created| BU
    BU -->|budget.alert| KF
    KF -->|budget.alert| NT

    ID --- DBM[(MySQL\nidentity_db)]
    TX --- DBT[(MySQL\ntransaction_db)]
    BU --- DBB[(MySQL\nbudget_db)]
    AI --- MG[(MongoDB\nai_history_db)]
    NT --- MN[(MongoDB\nnotification_db)]
```

| Component | Responsibility | Tech Stack | Port |
|---|---|---|---|
| Frontend | Giao diện người dùng | React 18, Vite, TailwindCSS | 3000 |
| API Gateway | Điểm vào duy nhất, xác thực và định tuyến request | Node.js, Express | 8080 |
| Identity Service | Đăng ký, đăng nhập, cấp phát và quản lý JWT | Node.js, Express, MySQL | 5001 |
| Transaction Service | Quản lý giao dịch thu/chi và danh mục | Node.js, Express, Sequelize, MySQL | 5002 |
| Budget Service | Thiết lập ngân sách, kiểm tra hạn mức qua Kafka | Java, Spring Boot, MySQL | 5003 |
| Report Service | Tổng hợp báo cáo và xu hướng chi tiêu | Java, Spring Boot | 5004 |
| AI Service | Phân tích chi tiêu, dự đoán, hỗ trợ chat tài chính bằng LLM | Node.js, Express, MongoDB | 5005 |
| Notification Service | Nhận event Kafka, lưu và quản lý thông báo | Node.js, Express, MongoDB | 5006 |
| MySQL | Cơ sở dữ liệu quan hệ cho 3 service | MySQL 8.0 | 3306 |
| MongoDB | Cơ sở dữ liệu NoSQL cho AI và Notification | MongoDB 7 | 27017 |
| Kafka | Message broker xử lý sự kiện bất đồng bộ | Confluent Kafka | 9092 |

---

## Quick Start

**Yêu cầu:** Docker và Docker Compose đã được cài đặt.

```bash
# Clone repository
git clone https://github.com/jnp2018/mid-project-676292796
cd mid-project-676292796

# Khởi chạy toàn bộ hệ thống
docker compose up --build

# Hoặc chạy nền
docker compose up --build -d
```

Kiểm tra hệ thống hoạt động:

```bash
# Health check từng service (qua Gateway)
curl http://localhost:8080/api/auth/health
curl http://localhost:8080/api/transactions/health
curl http://localhost:8080/api/budgets/health
curl http://localhost:8080/api/reports/health
curl http://localhost:8080/api/ai/health
curl http://localhost:8080/api/notifications/health

# Truy cập frontend
open http://localhost:3000
```

---

## Documentation

| Tài liệu | Mô tả |
|---|---|
| [docs/analysis-and-design.md](docs/analysis-and-design.md) | Phân tích và thiết kế hệ thống theo hướng tiếp cận Step-by-Step |
| [docs/analysis-and-design-ddd.md](docs/analysis-and-design-ddd.md) | Phân tích và thiết kế theo Domain-Driven Design |
| [docs/architecture.md](docs/architecture.md) | Kiến trúc hệ thống, pattern lựa chọn, sơ đồ triển khai |
| [docs/api-specs/identity-service.yaml](docs/api-specs/identity-service.yaml) | OpenAPI spec — Identity Service (đăng ký, đăng nhập, JWT) |
| [docs/api-specs/transaction-service.yaml](docs/api-specs/transaction-service.yaml) | OpenAPI spec — Transaction Service (giao dịch, danh mục) |
| [docs/api-specs/budget-service.yaml](docs/api-specs/budget-service.yaml) | OpenAPI spec — Budget Service (ngân sách) |
| [docs/api-specs/report-service.yaml](docs/api-specs/report-service.yaml) | OpenAPI spec — Report Service (báo cáo) |
| [docs/api-specs/ai-service.yaml](docs/api-specs/ai-service.yaml) | OpenAPI spec — AI Service (phân tích, dự đoán, chat) |
| [docs/api-specs/notification-service.yaml](docs/api-specs/notification-service.yaml) | OpenAPI spec — Notification Service (thông báo) |
| [.ai/vibe-coding-guide.md](.ai/vibe-coding-guide.md) | Hướng dẫn phát triển với AI (vibe coding) |

---

## Giấy phép

Dự án sử dụng [MIT License](LICENSE).

