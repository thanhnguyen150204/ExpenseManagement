# Prompt: Fix a Broken Service

Dùng prompt này khi một service không chạy hoặc có lỗi runtime.

---

## Prompt
```
Service [SERVICE_NAME] trong Docker Compose project Expense Management đang bị lỗi.

Thông tin service:
- Stack: [LANGUAGE/FRAMEWORK]
  - identity-service   → Node.js + mysql2 pool (identity_db)
  - transaction-service → Node.js + Sequelize (transaction_db)
  - budget-service     → Spring Boot 3 + Hibernate (budget_db, binary(16) UUIDs)
  - report-service     → Spring Boot 3 (query transaction_db + budget_db)
  - ai-service         → Node.js + MongoDB + OpenAI MCP tools
  - notification-service → Node.js + MongoDB + Kafka consumer
  - gateway            → Node.js Express proxy (port 8080)
- Database: [DB_TYPE — mysql / mongodb]
- Port nội bộ: 5000
- Thư mục: services/[SERVICE_NAME]/

Lỗi xảy ra: [MÔ TẢ — khi nào lỗi, api nào, trigger gì]

Log (docker compose logs [SERVICE_NAME] --tail=50):
[PASTE LOG TẠI ĐÂY]

Hãy:
1. Phân tích root cause
2. Đưa ra fix cụ thể (file path + code thay đổi đầy đủ)
3. Giải thích tại sao lỗi xảy ra
4. Nếu lỗi startup (service start trước DB) → thêm retry loop hoặc wait-for script
5. Nếu lỗi schema (budget binary UUID) → dùng UNHEX/HEX wrapper
```

---

## Lệnh debug thường dùng

```bash
# Xem log service
docker compose logs [service-name] --tail=50
docker compose logs -f [service-name]

# Xem trạng thái tất cả container
docker compose ps

# Restart 1 service (không build lại)
docker compose restart [service-name]

# Rebuild + restart 1 service
docker compose up --build -d [service-name]

# Vào trong container debug
docker compose exec [service-name] sh

# Ping service khác từ bên trong
docker compose exec [service-name] ping mysql
docker compose exec [service-name] ping mongodb

# Kiểm tra env vars
docker compose exec [service-name] env | grep -E "DB_|MONGO_|KAFKA_"

# Test health endpoint
curl http://localhost:8080/api/[service-prefix]/health
```

---

## Lỗi thường gặp trong project này

| Triệu chứng | Nguyên nhân | Fix |
|---|---|---|
| `ER_HOST_NOT_PRIVILEGED` | MySQL volume cũ với credentials khác | `docker compose down && docker volume rm expense-management_mysql-data && docker compose up -d` |
| `Table 'xxx' doesn't exist` | Service start trước MySQL init xong | `docker compose restart [service]` sau khi MySQL sẵn sàng |
| `ECONNREFUSED kafka:9092` | Kafka chưa sẵn sàng | Service có retry tự động, chờ 30s hoặc restart |
| `no matching manifest for linux/arm64` | Image alpine không có ARM64 build | Đổi sang image không có `-alpine` suffix trong Dockerfile |
| `MongoNetworkError` | MongoDB chưa sẵn sàng | Restart notification-service hoặc ai-service |

---

## Kiểm tra sau khi fix

```bash
# Kiểm tra tất cả service Up
docker compose ps

# Test health của service vừa fix
curl http://localhost:8080/api/[prefix]/health

# Theo dõi log 30s xem có error mới không
docker compose logs -f [service-name] &
sleep 30 && kill %1
```
