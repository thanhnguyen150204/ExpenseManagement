# Prompt: Scaffold a New Microservice

Dùng prompt này để tạo một microservice mới hoàn chỉnh.

---

## Prompt

```
Tạo microservice mới có tên [SERVICE_NAME] trong project Expense Management.

Location: services/[SERVICE_NAME]/
Stack: [LANGUAGE] + [FRAMEWORK]
  Gợi ý:
  - Node.js + Express (giống identity-service, transaction-service)
  - Spring Boot 3 + Hibernate (giống budget-service)

Database: [DB_TYPE]
  - MySQL → thêm database mới vào scripts/init-mysql.sql
  - MongoDB → dùng chung container mongodb

Entity chính: [ENTITY_NAME] (số nhiều: [ENTITY_PLURAL])

Yêu cầu:
1. Cấu trúc thư mục theo pattern của project:
   src/
     index.js (hoặc main/ cho Java)
     routes/
     controllers/
     models/
     middlewares/
     utils/
2. Dockerfile (dùng non-alpine image nếu Java — ARM64 compat)
3. GET /health → {"status": "ok"}
4. CRUD endpoints:
   GET    /api/[ENTITY_PLURAL]          → list (có filter + pagination)
   GET    /api/[ENTITY_PLURAL]/:id      → get by ID
   POST   /api/[ENTITY_PLURAL]          → create
   PUT    /api/[ENTITY_PLURAL]/:id      → update
   DELETE /api/[ENTITY_PLURAL]/:id      → delete
5. JWT auth middleware (copy pattern từ identity-service)
6. Input validation + error handling
7. Response format: { success: true, data: ... } (Node) | ResponseEntity (Java)
8. OpenAPI spec: docs/api-specs/[SERVICE_NAME].yaml
9. Thêm vào docker-compose.yml:
   - Service config
   - depends_on: [mysql/mongodb/kafka tùy cần]
   - healthcheck
10. Thêm gateway route trong gateway/src/config/routes.js
11. readme.md với setup + API summary
12. Unit tests cơ bản

Service phải:
- Listen port 5000 bên trong container
- Dùng environment variables (không hardcode)
- Giao tiếp với service khác qua Docker Compose service name
```

---

## Pattern của project (Node.js)

Xem mẫu: `services/transaction-service/src/` — đây là service Node.js chuẩn nhất.

```
index.js          → Express app setup, port 5000
routes/           → Định nghĩa routes, gắn middleware
controllers/      → Business logic
models/           → Sequelize models (MySQL) hoặc Mongoose (MongoDB)
middlewares/      → auth.js (verify JWT), validate.js
utils/            → response.js { success(), error() }
```

## Env vars mẫu thêm vào docker-compose.yml

```yaml
[service-name]:
  build: ./services/[service-name]
  environment:
    - DB_HOST=mysql
    - DB_PORT=3306
    - DB_NAME=[service]_db
    - DB_USER=admin
    - DB_PASS=changeme
    - JWT_SECRET=${JWT_SECRET}
    - KAFKA_BROKERS=kafka:9092
  depends_on:
    mysql:
      condition: service_healthy
  networks:
    - app-network
```
