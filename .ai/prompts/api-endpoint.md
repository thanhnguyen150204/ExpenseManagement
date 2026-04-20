# Prompt: Add a New API Endpoint

Dùng prompt này để thêm endpoint mới vào một service có sẵn.

---

## Prompt

```
Thêm API endpoint mới vào [SERVICE_NAME] trong project Expense Management.

Thông tin service:
- Stack: [STACK]
  - identity-service / transaction-service / ai-service / notification-service → Node.js + Express
  - budget-service / report-service → Spring Boot 3 + Hibernate
- Đọc file docs/api-specs/[SERVICE_NAME].yaml để hiểu API hiện tại
- Đọc services/[SERVICE_NAME]/src/routes/ và controllers/ để theo đúng pattern

Endpoint cần thêm:
  Method: [HTTP_METHOD]
  Path:   [ENDPOINT_PATH]
  Mô tả: [DESCRIPTION]
  Auth:   [Cần JWT Bearer token / Không cần]

Request body:
[REQUEST_SCHEMA]

Response:
  - 200/201: [RESPONSE_SCHEMA]
  - 400: { "success": false, "error": "validation message" }
  - 401: { "success": false, "error": "Unauthorized" }
  - 404: { "success": false, "error": "Not found" }
  - 500: { "success": false, "error": "Internal server error" }

Yêu cầu:
1. Thêm handler trong services/[SERVICE_NAME]/src/controllers/
2. Thêm route trong services/[SERVICE_NAME]/src/routes/
3. Thêm input validation (joi cho Node.js / @Valid cho Spring)
4. Cập nhật OpenAPI spec: docs/api-specs/[SERVICE_NAME].yaml
5. Thêm unit test cho endpoint mới
6. Nếu cần Kafka event: publish qua services/[SERVICE_NAME]/src/kafka/producer.js
7. Follow response format: { success: true, data: ... } (Node) hoặc ResponseEntity (Java)
```

---

## Ví dụ thực tế trong project

```
Thêm endpoint vào transaction-service:

Method: GET
Path:   /api/transactions/balance
Mô tả: Tính tổng income - expense của user trong khoảng thời gian
Auth:   Cần JWT

Query params:
  user_id: string (required)
  start_date: date string YYYY-MM-DD (optional)
  end_date:   date string YYYY-MM-DD (optional)

Response 200:
{
  "success": true,
  "data": {
    "total_income": 26000000,
    "total_expense": 12240000,
    "balance": 13760000,
    "currency": "VND"
  }
}
```

---

## Gateway route (nếu cần thêm prefix mới)

File: `gateway/src/config/routes.js`

```js
// Thêm route mapping mới
{ path: '/api/[prefix]', target: 'http://[service-name]:5000' }
```
