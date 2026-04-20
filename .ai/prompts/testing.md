# Prompt: Generate Tests

Dùng prompt này để tạo tests cho một service hoặc endpoint.

---

## Prompt (paste vào AI, điền vào [PLACEHOLDER])

```
Viết tests cho [SERVICE_NAME] trong project Expense Management.

Thông tin service:
- Stack: [STACK]
  - identity-service   → Node.js + Jest + mysql2
  - transaction-service → Node.js + Jest + Sequelize (mock)
  - budget-service     → Spring Boot + JUnit 5 + Mockito
  - ai-service         → Node.js + Jest + MongoDB (mock)
- Test framework: [TEST_FRAMEWORK]
- File đặt tại: services/[SERVICE_NAME]/src/__tests__/ (Node) hoặc src/test/ (Java)

Test các trường hợp sau:

1. Health check
   - GET /health → 200 {"status": "ok"}

2. [ENDPOINT] — ví dụ: POST /api/transactions
   - Happy path: request hợp lệ → 201 với dữ liệu đã tạo
   - Validation: thiếu field bắt buộc → 400 với message lỗi rõ ràng
   - Auth: không có JWT → 401
   - Not found: ID không tồn tại → 404
   - DB error: database unavailable → 500

3. Input validation
   - Missing required fields
   - Wrong types (string thay vì number)
   - Boundary values (amount < 0, empty string)

Yêu cầu:
- Mock external dependencies (database, other services, Kafka)
- Setup/teardown test data sạch
- Test cả happy path và error cases
- Tên test mô tả rõ: "should return 404 when transaction not found"
- Aim for >80% coverage

Đọc file src/routes/ và src/controllers/ để hiểu API trước khi viết test.
```

---

## Framework theo Stack

| Service | Language | Test Framework | Mock |
|---|---|---|---|
| identity-service | Node.js | Jest | jest.mock('mysql2') |
| transaction-service | Node.js | Jest | jest.mock('../models') |
| budget-service | Java | JUnit 5 + Mockito | @MockBean |
| report-service | Java | JUnit 5 + Mockito | @MockBean |
| ai-service | Node.js | Jest | jest.mock('../mcp/engine') |
| notification-service | Node.js | Jest | jest.mock('kafkajs') |

---

## Chạy tests

```bash
# Node.js services
docker compose exec [service] npm test
# hoặc
cd services/[service] && npm test

# Java services (Maven)
docker compose exec [service] ./mvnw test
# hoặc
cd services/[service] && ./mvnw test

# Xem coverage report
npm test -- --coverage          # Jest
./mvnw test jacoco:report       # Maven + JaCoCo
```

---

## Tips vibe code tests

- Cung cấp cho AI: file controller + route + model → AI sẽ viết test khớp với implementation
- Với budget-service: nhắc AI rằng UUID columns là `binary(16)` → mock phải dùng `UNHEX()`
- Với ai-service: mock `chatWithTools` để test controller logic mà không call OpenAI thật
