# Analysis and Design — Business Process Automation Solution

> **Goal**: Analyze a specific business process and design a service-oriented automation solution (SOA/Microservices).

**References:**

1. _Service-Oriented Architecture: Analysis and Design for Services and Microservices_ — Thomas Erl (2nd Edition)
2. _Microservices Patterns: With Examples in Java_ — Chris Richardson
3. _Bài tập — Phát triển phần mềm hướng dịch vụ_ — Hung Dang

---

## 1. 🎯 Problem Statement

Describe the specific business process (use case) your system addresses:

- **Domain**: Expense Personal Finance Management (Quản lý tài chính cá nhân)
- **Problem**: Vấn đề cốt lõi là sự khó khăn của người dùng trong việc theo dõi chi tiêu liên tục và thiếu sự cảnh báo tự động khi mức chi tiêu sắp vượt ngưỡng an toàn của ngân sách.
  - Người dùng ghi chép chi tiêu thủ công, phân tán.
  - Thiếu cơ chế theo dõi tổng chi tiêu so với hạn mức (ngân sách) đã đề ra.
  - Không có cảnh báo tự động khi ngân sách ở mức báo động (ví dụ: đã tiêu 80% ngân sách tháng).
  - **Mục tiêu**: Tự động hóa quy trình **Thêm giao dịch chi tiêu, kiểm tra ngân sách và phát cảnh báo**, đảm bảo dữ liệu đồng bộ và người dùng nhận cấu hình cảnh báo một cách tức thời.
- **Users/Actors**: Người dùng cá nhân
- **Scope**:
  - **In scope**:
    - Xác thực: đăng nhập, đăng ký và cấp phát thẻ JWT.
    - Giao dịch: thêm, sửa, xóa, lấy danh sách giao dịch thu/chi (thuộc các danh mục).
    - Ngân sách: thiết lập hạn mức theo danh mục (tuần/tháng/năm), tính toán ngân sách còn lại dựa trên giao dịch.
    - Báo cáo: tổng hợp dữ liệu chi tiêu hàng ngày, theo danh mục và xu hướng.
    - Thông báo: gửi cảnh báo (Notification) tự động khi ngân sách vượt ngưỡng hoặc hết hạn.
    - Trí tuệ tự nhiên (AI): Gợi ý phân loại giao dịch hoặc xem xét chi tiêu.
  - **Out of Scope**:
    - Tích hợp cổng thanh toán thực tế (Payment Gateway, Banking API).
    - Tính năng kế toán phức tạp hoặc quản lý nợ doanh nghiệp.

**Process Diagram:**
![Process Diagram](asset/Process%20Diagram.png)

### 1.2 Existing Automation Systems

Các hệ thống / database hiện có liên quan đến quy trình này trong hệ thống:

| System Name     | Type     | Current Role                                             | Interaction Method                         |
| --------------- | -------- | -------------------------------------------------------- | ------------------------------------------ |
| Identity DB     | Database | Quản lý thông tin định danh và Token đăng nhập. | Access qua Identity Service (MySQL).       |
| Transaction DB  | Database | Lưu trữ danh mục (Category) và giao dịch chi tiêu. | Access qua Transaction Service (MySQL).    |
| Budget DB       | Database | Lưu trữ thông tin ngân sách, hạn mức cảnh báo.  | Access qua Budget Service (MySQL).         |
| Notification DB | Database | Lưu trữ các thông báo gửi đến user.              | Access qua Notification Service (MongoDB). |

### 1.3 Non-Functional Requirements

Các yêu cầu phi chức năng là cơ sở để xác định các ứng viên (Utility Service và Microservice Candidates).

| Requirement   | Description                                                                                                                           |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Performance   | Quá trình tính toán ngân sách và cảnh báo phải ở chế độ gần-thời-gian-thực (near real-time) sau khi lưu giao dịch. |
| Configuration | Dữ liệu cấu trúc khác nhau (giao dịch, log cảnh báo) yêu cầu Database khác nhau (MySQL vs MongoDB).                        |
| Consistency   | Tính nhất quán dữ liệu giữa Giao dịch tạo ra (Transaction) và tổng chi tiêu của Budget.                                   |
| Availability  | Đảm bảo uptime cao. Nếu Budget / Notification bảo trì, User vẫn nên thêm được Giao dịch mới.                            |

---

## 2. 🧩 Service-Oriented Analysis

### 2.1 Decompose Business Process & 2.2 Filter Unsuitable Actions

Phân rã quy trình "Tạo giao dịch chi tiêu và kiểm tra cảnh báo ngân sách" ở mục 1.1 thành các hành động chi tiết.

| Step | Activity                                                       | Actor         | Suitable? |
| ---- | -------------------------------------------------------------- | ------------- | --------- |
| 1    | Mở form thêm chi tiêu                                       | Người dùng | ❌        |
| 2    | Kiểm tra quyền truy cập (Token JWT)                         | Hệ thống    | ✅        |
| 3    | Lấy danh sách danh mục (Categories)                         | Hệ thống    | ✅        |
| 4    | Nhập thông tin & Submit số tiền                            | Người dùng | ❌        |
| 5    | Lưu giao dịch thu/chi (Transaction)                          | Hệ thống    | ✅        |
| 6    | Gửi Event báo hiệu có giao dịch mới (Produce message)    | Hệ thống    | ✅        |
| 7    | Nhận Event giao dịch (Consume message)                       | Hệ thống    | ✅        |
| 8    | Lấy thông tin hạn mức Ngân sách (Budget) tương ứng    | Hệ thống    | ✅        |
| 9    | Tính toán % chi tiêu so với hạn mức                      | Hệ thống    | ✅        |
| 10   | Kiểm tra ngưỡng báo động (VD vượt mức 80% hoặc 100%) | Hệ thống    | ✅        |
| 11   | Lưu và tạo thông báo Alert                                | Hệ thống    | ✅        |
| 12   | Hiển thị Alert cho User trên ứng dụng                     | Hệ thống    | ✅        |
| 13   | Cập nhật số liệu biểu đồ Thống kê tổng hợp (Report) | Hệ thống    | ✅        |

> Actions marked ❌: manual-only, require human judgment, or cannot be encapsulated as a service.

### 2.3 Entity Service Candidates

Xác định các thực thể và nhóm chúng lại thành các Entity Service Candidates.

| Entity                 | Service Candidate    | Agnostic Actions                                 |
| ---------------------- | -------------------- | ------------------------------------------------ |
| User / Token           | Identity Service     | Xác thực người dùng, Cấp Token             |
| Category / Transaction | Transaction Service  | Truy xuất, thêm, sửa giao dịch và danh mục |
| Budget                 | Budget Service       | Truy xuất, thêm, sửa định mức ngân sách  |
| Notification           | Notification Service | Gửi, Đọc thông báo cảnh báo               |

### 2.4 Task Service Candidate

Nhóm các nghiệp vụ xử lý luồng, không hoàn toàn mang tính tái sử dụng cao (non-agnostic), mà thiên về một quy trình nghiệp vụ tổng hợp, phối hợp từ nhiều service.

| Non-agnostic Action                                                                                                                                                                                                                                              | Task Service Candidate                                                     |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| 1. Nhận thông tin Giao dịch mới qua sự kiện`<br>` 2. Tính tổng chi đã thực hiện `<br>` 3. Lấy thông tin Ngân sách `<br>` 4. So sánh số tiền chi với Budget Alert Threshold `<br>` 5. Yêu cầu tạo Thông báo nều vượt ngưỡng | Budget Status Calculation (Có thể gắn trực tiếp trên Budget Service) |
| Cập nhật, thống kê các đường biểu diễn dữ liệu chi tiêu hàng ngày                                                                                                                                                                                 | Report / Summary Controller (Report Service)                               |

### 2.5. Identify Resources

Ánh xạ các thực thể/quy trình thành URI Resources theo tiêu chuẩn REST.

| Entity / Process  | Resource URI             |
| ----------------- | ------------------------ |
| Auth / User       | `/auth/` , `/users/` |
| Category          | `/categories/`         |
| Transaction       | `/transactions/`       |
| Budget            | `/budgets/`            |
| Report            | `/reports/`            |
| Notification      | `/notifications/`      |
| AI (Smart helper) | `/ai/`                 |

### 2.6 Associate Capabilities with Resources and Methods

| Service Candidate    | Capability                                           | Resource                        | HTTP Method |
| -------------------- | ---------------------------------------------------- | ------------------------------- | ----------- |
| Identity Service     | Đăng ký tài khoản mới                          | `/auth/register`              | POST        |
| Identity Service     | Đăng nhập lấy Access Token & Refresh Token       | `/auth/login`                 | POST        |
| Identity Service     | Làm mới Token                                      | `/auth/refresh`               | POST        |
| Identity Service     | Lấy thông tin người dùng hiện tại             | `/auth/me`                    | GET         |
| Identity Service     | Cập nhật profile (tên, avatar)                    | `/users/{id}`                 | PUT         |
| Identity Service     | Đổi mật khẩu                                     | `/users/{id}/password`        | PUT         |
| Transaction Service  | Lấy danh sách giao dịch (phân trang, filter)     | `/transactions`               | GET         |
| Transaction Service  | Thêm giao dịch chi tiêu / thu nhập mới          | `/transactions`               | POST        |
| Transaction Service  | Cập nhật giao dịch                                | `/transactions/{id}`          | PUT         |
| Transaction Service  | Xóa giao dịch                                      | `/transactions/{id}`          | DELETE      |
| Transaction Service  | Lấy tổng thu/chi/cân bằng (Balance)              | `/transactions/balance`       | GET         |
| Transaction Service  | Lấy danh sách danh mục                            | `/categories`                 | GET         |
| Transaction Service  | Thêm danh mục mới                                 | `/categories`                 | POST        |
| Budget Service       | Lấy danh sách ngân sách của user                | `/budgets`                    | GET         |
| Budget Service       | Thiết lập ngân sách mới (weekly/monthly/yearly) | `/budgets`                    | POST        |
| Budget Service       | Cập nhật hạn mức ngân sách                     | `/budgets/{id}`               | PUT         |
| Budget Service       | Xóa ngân sách                                     | `/budgets/{id}`               | DELETE      |
| Budget Service       | Kiểm tra tình trạng % đã chi so với hạn mức  | `/budgets/status`             | GET         |
| Report Service       | Báo cáo tổng quan thu chi theo tháng/năm        | `/reports/summary`            | GET         |
| Report Service       | Thống kê chi tiêu theo danh mục                  | `/reports/by-category`        | GET         |
| Report Service       | Báo cáo xu hướng theo tháng                     | `/reports/trends`             | GET         |
| Report Service       | Thống kê hàng ngày                               | `/reports/daily`              | GET         |
| Notification Service | Gửi cảnh báo (internal)                           | `/notifications/send`         | POST        |
| Notification Service | Xem danh sách thông báo                           | `/notifications`              | GET         |
| Notification Service | Lấy số lượng thông báo chưa đọc             | `/notifications/unread-count` | GET         |
| Notification Service | Đánh dấu 1 thông báo đã đọc                 | `/notifications/read/{id}`    | PUT         |
| Notification Service | Đánh dấu tất cả đã đọc                      | `/notifications/read-all`     | PUT         |
| AI Service           | Phân loại tự động danh mục giao dịch          | `/ai/categorize`              | POST        |
| AI Service           | Phân tích thói quen chi tiêu                     | `/ai/analyze`                 | POST        |
| AI Service           | Dự báo chi tiêu tương lai                       | `/ai/predict`                 | POST        |
| AI Service           | Trợ lý trò chuyện tài chính                    | `/ai/chat`                    | POST        |

### 2.7 Utility Service & Microservice Candidates

Dựa trên Yêu cầu phi chức năng (1.3) và sự phân cụm, chúng ta định nghĩa các Microservice độc lập.

| Candidate           | Type (Utility / Microservice)  | Justification                                                                                                                                                   |
| ------------------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Identity Service    | Utility                        | Chịu trách nhiệm quản lý User và xác thực JWT, tính sử dụng chung cao (cross-cutting) cho API Gateway.                                               |
| Transaction Service | Microservice                   | Core nghiệp vụ xử lý dữ liệu chi tiêu. Số lượng Query cực lớn.                                                                                      |
| Budget Service      | Microservice                   | Tính toán Logic nghiệp vụ, tách rời để có tính chịu lỗi cực cao, ngăn không cho việc Check Budget hỏng làm lỗi chức năng tạo Transaction. |
| Report Service      | Microservice (Data Aggregator) | Tách rời tính toán thống kê (Báo cáo tổng), giảm tải cho Transaction DB.                                                                             |
| AI Service          | Utility                        | Cung cấp giao tiếp Prompt OpenAI, có thể xem như tiện ích API cắm thêm không ảnh hưởng độ ổn định DB nội bộ.                                |

### 2.8 Service Composition Candidates

Biểu đồ tương tác giữa các service tham gia vào quy trình thêm chi tiêu, kiểm tra hạn mức và thông báo qua Kafka.

![Service Composition Candidates — Sequence Diagram](asset/CompositionCandidates.jpg)

---

## Part 3 — Service-Oriented Design

### 3.1 Uniform Contract Design

File đặc tả OpenAPI sẽ nằm trong thư mục `docs/api-specs/`:

- `docs/api-specs/identity-service.yaml`
- `docs/api-specs/transaction-service.yaml`
- `docs/api-specs/budget-service.yaml`
- `docs/api-specs/report-service.yaml`
- `docs/api-specs/ai-service.yaml`
- `docs/api-specs/notification-service.yaml`

*(Xem chi tiết trong các file `.yaml` tại thư mục bài viết.)*

### 3.2 Service Logic Design

Luồng nghiệp vụ xử lý nội bộ của TẤT CẢ các Service tham gia vào hệ thống:

**1. Identity Service:**

Identity Service xử lý xác thực người dùng qua 5 endpoint chính, phân nhánh theo loại yêu cầu. Khi đăng ký thành công, service phát sự kiện `user.registered` qua Kafka để Notification Service gửi thông báo chào mừng.

![Identity Service — Service Logic Design](asset/identity-service.jpg)



**2. Transaction Service:****

```plantuml
@startuml
start
:Nhận Yêu cầu POST /transactions (Kèm JWT);
:Giải mã JWT lấy UserID;
:Validate Body Dữ liệu (Amount, Category_ID...);
if (Category hợp lệ không?) then (Không)
  :Trả về 400 Bad Request;
  stop
else (Có)
  :Lưu Object Transaction vào Database MySQL;
  :Gọi Kafka Producer phát event 'transaction.created';
  :Trả về Object Transaction JSON (201 Created);
  stop
endif
@enduml
```

**3. Budget Service (Consumer Processing logic):**

```plantuml
@startuml
start
:Lắng nghe Topic Kafka (transaction.created);
:Lọc Lấy category_id, amount, userid từ Payload;
:Truy vấn thiết lập Ngân sách Budget từ MySQL cho user đó;
if (Có Budget áp dụng cho category này?) then (Có)
  :Gọi gộp API sang Transaction lấy Tổng chi tiêu hiện tại;
  :Lấy Tổng chi = Tổng chi đang có + New Amount;
  :Tính % = (Tổng chi / AmountLimit) * 100;
  if (% >= Ngưỡng Alert ? VD: 80% hoặc 100%) then (Có)
    :Tạo đối tượng Event Cảnh báo Ngân Sách;
    :Gọi Kafka Publish "budget.alert" (Status: Warning / Exceeded);
  else (Không)
    :Ghi log Trạng thái "An toàn";
  endif
else (Không)
endif
stop
@enduml
```

**4. Report Service:**

```plantuml
@startuml
start
:Nhận Yêu cầu GET /reports/summary;
:Kiểm tra Access Token & User ID;
:Gọi REST sang API của TransactionService\nđể lấy danh sách all giao dịch thô;
if (Lấy dữ liệu thô thành công?) then (Có)
  :Lặp qua toàn bộ Transaction (Java Streams);
  :Nhóm theo Income/Expense;
  :Nhóm theo Category_ID;
  :Đóng gói Response Object chuẩn hóa;
  :Trả về 200 OK & Dữ liệu mảng JSON cho Biểu đồ;
  stop
else (Không)
  :Cả hệ thống trả về 500 Internal Error;
  stop
endif
@enduml
```

**5. Notification Service:**

Notification Service hoạt động theo 2 luồng song song: (A) **Kafka Consumer** lắng nghe 3 topics (`user.registered`, `budget.alert`, `ai.insight`) để tự động tạo thông báo trong nền, và (B) **REST API** cung cấp 6 endpoints cho Frontend đọc, đánh dấu và xóa thông báo. Dữ liệu lưu trữ trên MongoDB (notification_db) dưới dạng Document với schema linh hoạt.

**5a. Kafka Consumer — Tự động tạo thông báo (Background):**

![Notification Service — Kafka Consumer](asset/KafkaConsumer.jpg)

**5b. REST API — Quản lý thông báo cho User:**

![Notification Service — REST API Endpoints](asset/notification-service.jpg)

**6. AI Service:**

```plantuml
@startuml
start
:Nhận Yêu cầu POST /ai/categorize;
:Lấy chuỗi 'transaction_description';
:Xây dựng System Prompt (Kèm danh sách\ncác danh mục được hỗ trợ);
:Gửi Request tới LLM (OpenRouter / OpenAI APIs);
if (Nhận được phản hồi Data?) then (Có)
  :Trích xuất ID Danh mục từ Text JSON trả về;
  :Trả về 200 OK & ID Danh mục phù hợp nhất;
  stop
else (Không)
  :Trả về 503 LLM Unavailable;
  stop
endif
@enduml
```



```plantuml
@startuml
title Notification Service — Kafka Consumer (Background)
start
:Kafka Consumer đang lắng nghe\n3 topics: user.registered, budget.alert, ai.insight;
:Nhận message từ Kafka Broker;
:Parse JSON payload từ message.value;

switch (Topic nhận được?)
case (user.registered)
  :Tạo Notification data:\ntype = "daily_reminder"\ntitle = "Chào mừng bạn!"\nmessage = "Xin chào {email}! Tài khoản được tạo thành công.";
  note right: Event từ\nIdentity Service\nkhi user đăng ký
case (budget.alert)
  :Tạo Notification data:\ntype = "budget_alert"\ntitle = "Cảnh báo ngân sách"\nmessage = "Bạn đã dùng {percentage}% ngân sách {budgetName}."\ndata = {budgetId, budgetName, percentage, spent, limit};
  note right: Event từ\nBudget Service\nkhi vượt ngưỡng
case (ai.insight)
  :Tạo Notification data:\ntype = "ai_insight"\ntitle = "Phân tích AI mới"\nmessage = payload.summary\ndata = {insightId};
  note right: Event từ\nAI Service\nkhi có phân tích mới
case (unknown topic)
  :console.warn("unknown topic");
  stop
endswitch

:new Notification(notificationData);
:notification.save() → MongoDB notification_db;
:Log: "Notification saved for user [userId]";
stop
@enduml
```

**5b. REST API — Quản lý thông báo cho User:**

**6. AI Service:**

```plantuml
@startuml
start
:Nhận Yêu cầu POST /ai/categorize;
:Lấy chuỗi 'transaction_description';
:Xây dựng System Prompt (Kèm danh sách\ncác danh mục được hỗ trợ);
:Gửi Request tới LLM (OpenRouter / OpenAI APIs);
if (Nhận được phản hồi Data?) then (Có)
  :Trích xuất ID Danh mục từ Text JSON trả về;
  :Trả về 200 OK & ID Danh mục phù hợp nhất;
  stop
else (Không)
  :Trả về 503 LLM Unavailable;
  stop
endif
@enduml
```
