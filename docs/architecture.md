# System Architecture

> This document is completed **after** [Analysis and Design](analysis-and-design.md).
> Based on the Service Candidates and Non-Functional Requirements identified there, select appropriate architecture patterns and design the deployment architecture.

**References:**

1. _Service-Oriented Architecture: Analysis and Design for Services and Microservices_ — Thomas Erl (2nd Edition)
2. _Microservices Patterns: With Examples in Java_ — Chris Richardson
3. _Bài tập — Phát triển phần mềm hướng dịch vụ_ — Hung Dang 

---

## 1. Pattern Selection

Select patterns based on business/technical justifications from your analysis.

| Pattern                      | Selected? | Business/Technical Justification                                                                                                                                                                  |
| ---------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| API Gateway                  | Yes       | Cung cấp single entry point cho toàn hệ thống, tập trung xử lý bảo mật (Validate Access Token), routing đến các backend service như Identity, Transaction, Budget... và bảo mật các service nội bộ khỏi Internet.                                                                  |
| Database per Service         | Yes       | Mỗi service nghiệp vụ (Identity, Transaction, Budget, Notification) sở hữu database riêng của nó (MySQL đối với hệ lưu trữ cấu trúc quan hệ, và MongoDB với ghi log NoSQL), đảm bảo tính cô lập dữ liệu.                                                                                          |
| Event-driven / Message Queue | Yes       | Giao tiếp bất đồng bộ thông qua **Apache Kafka**. Khi TransactionService có giao dịch được thêm mới, nó phát ra event. BudgetService lắng nghe event để xử lý kiểm tra ngân sách. NotificationService lắng nghe để bắn thông báo.                                                              |
| Shared Database (Anti-Pattern)| No       | Tránh liên kết rủi ro, tuy nhiên với Report Service, để thuận tiện hiện tại nó lấy dữ liệu tổng hợp bằng cách gọi nội bộ tới API của TransactionService.                                                                                                                        |

---

## 2. System Components

| Component                | Responsibility                                                      | Tech Stack                              | Port |
| ------------------------ | ------------------------------------------------------------------- | --------------------------------------- | ---- |
| **Frontend**             | Giao diện tương tác với người dùng cá nhân (React) | Vite + React                           | 5173 |
| **Gateway**              | Single entry point — Nhận yêu cầu, kiểm tra (middleware auth) và định tuyến | Node.js, Express, `http-proxy-middleware` | 8080 |
| **Identity Service**     | Đăng ký, Đăng nhập, Quản lý tài khoản, Tạo và Cấp Token JWT | Node.js, Express, MySQL                 | 5001 |
| **Transaction Service**  | Quản lý giao dịch thu/chi, phân loại danh mục, gửi Kafka Event `transaction.created` | Node.js, Express, Sequelize, MySQL, Kafka | 5002 |
| **Budget Service**       | Thiết lập ngân sách, nhận event Kafka để kiểm tra mức chi so với ngân sách, gửi event cảnh báo `budget.alert` | Java, Spring Boot, MySQL, Kafka | 5003 |
| **Report Service**       | Phân tích dữ liệu, tổng hợp báo cáo và đường xu hướng chi tiêu | Java, Spring Boot                 | 5004 |
| **AI Service**           | Tích hợp LLM (OpenAI) cho phép chat và dự đoán, phân tích tự động. | Node.js, Express                 | 5005 |
| **Notification Service** | Consume event `budget.alert` và lưu thông báo cảnh báo cho người dùng | Node.js, Express, MongoDB, Kafka       | 5006 |
| **Kafka & Zookeeper**    | Hệ thống Message Broker chuyên biệt cho luồng trao đổi dữ liệu Pub/Sub theo sự kiện | Confluent Kafka Platform | 9092, 29092 |
| **MySQL / MongoDB**      | Các Database lưu trữ tương ứng với các Service yêu cầu | MySQL 8.0, MongoDB 7 | 3306, 27017 |

---

## 3. Communication

### Inter-service Communication Matrix

| From -> To | Gateway | Identity Service | Transaction Service | Budget Service | Report Service | Notification Service | AI Service |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Frontend** | HTTP/REST | - | - | - | - | - | - |
| **Gateway** | - | HTTP/REST<br>*(Forward /auth)* | HTTP/REST<br>*(Forward /transactions)* | HTTP/REST<br>*(Forward /budgets)* | HTTP/REST<br>*(Forward /reports)* | HTTP/REST<br>*(Forward /notifications)* | HTTP/REST<br>*(Forward /ai)* |
| **Transaction Service** | - | - | - | Async Event<br>*(Kafka: transaction.created)* | - | - | - |
| **Budget Service** | - | - | HTTP/REST<br>*(Gọi REST lấy tổng chi)* | - | - | Async Event<br>*(Kafka: budget.alert)* | - |
| **Report Service** | - | - | HTTP/REST<br>*(Gọi REST lấy list tx)* | - | - | - | - |

*(Một vài service có dùng REST để fetch dữ liệu từ service khác, tuy nhiên luồng sinh/kiểm tra quan trọng thì dùng Async Event)*

---

## 4. Architecture Diagram

Mã sơ đồ kiến trúc (PlantUML) cho hệ thống Quản lý Tài chính / Thiết lập Ngân Sách:

```plantuml
@startuml
skinparam componentStyle rectangle
skinparam linetype ortho

title Architecture Diagram — Personal Finance Management System

actor "Người dùng" as User

package "Frontend Container" {
    [React Web App\n(Vite :5173)] as WebApp
}

package "API Gateway" {
    [Gateway\n(Express :8080)] as Gateway
}

package "Backend Microservices (Docker Compose)" {

    package "Identity Service (Node.js :5001)" {
        [Auth & User\nController] as Identity
        database "MySQL\nidentity_db" as DBIdentity
        Identity --> DBIdentity
    }

    package "Transaction Service (Node.js :5002)" {
        [Transaction &\nCategory Controller] as Transaction
        database "MySQL\ntransaction_db" as DBTransaction
        Transaction --> DBTransaction
    }

    package "Budget Service (Spring Boot :5003)" {
        [Budget Controller\n+ Kafka Consumer] as Budget
        database "MySQL\nbudget_db" as DBBudget
        Budget --> DBBudget
    }

    package "Report Service (Spring Boot :5004)" {
        [Report Controller\n(Data Aggregator)] as Report
        note bottom of Report : Không có DB riêng\nLấy dữ liệu từ Transaction
    }

    package "AI Service (Node.js :5005)" {
        [AI Controller\n(LLM Integration)] as AI
    }

    package "Notification Service (Node.js :5006)" {
        [Notification Controller\n+ Kafka Consumer] as Noti
        database "MongoDB\nnotification_db" as DBNoti
        Noti --> DBNoti
    }

    queue "Apache Kafka\n(Confluent :9092)" as Kafka
}

' ===== User -> Frontend -> Gateway =====
User --> WebApp : Tương tác giao diện
WebApp --> Gateway : HTTP/REST JSON

' ===== Gateway -> Services (Synchronous REST Proxy) =====
Gateway --> Identity : /api/auth, /api/users
Gateway --> Transaction : /api/transactions, /api/categories
Gateway --> Budget : /api/budgets
Gateway --> Report : /api/reports
Gateway --> Noti : /api/notifications
Gateway --> AI : /api/ai

' ===== Kafka Event Flow (Asynchronous) =====
Transaction ..> Kafka : **Produce**\ntransaction.created
Kafka ..> Budget : **Consume**\ntransaction.created
Budget ..> Kafka : **Produce**\nbudget.alert
Kafka ..> Noti : **Consume**\nbudget.alert

' ===== Internal REST (Synchronous Service-to-Service) =====
Budget -[#blue]-> Transaction : REST: GET /transactions/balance\n(Lấy tổng chi tiêu)
Report -[#blue]-> Transaction : REST: GET /transactions\n(Lấy danh sách giao dịch thô)
AI -[#blue]-> Transaction : REST: GET /transactions\n(Lấy data cho phân tích)

@enduml
```

---

## 5. Deployment

- Tất cả các dịch vụ (Kể cả Web, Gateway, Services và Database, Kafka) đều được **containerized** với Docker.
- Orchestration thông qua tệp `docker-compose.yml`.
- System khởi chạy qua duy nhất 1 lệnh: `docker compose up --build`. Mạng nội bộ cho hệ thống tên là `app-network`.