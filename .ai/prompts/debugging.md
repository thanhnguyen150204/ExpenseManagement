# Prompt: Debug an Issue

Dùng prompt này khi gặp bug hoặc lỗi trong hệ thống.

---

## Prompt

```
Tôi đang gặp lỗi trong project microservices Expense Management:

**Service**: [SERVICE_NAME]
  - identity-service   → Node.js + MySQL (identity_db)
  - transaction-service → Node.js + Sequelize + MySQL (transaction_db)
  - budget-service     → Spring Boot + MySQL (budget_db) [binary(16) UUIDs]
  - ai-service         → Node.js + MongoDB
  - notification-service → Node.js + MongoDB + Kafka
  - report-service     → Spring Boot + MySQL
  - gateway            → Node.js Express proxy (port 8080)

**Lỗi**: [ERROR_MESSAGE]
**Khi nào xảy ra**: [MÔ TẢ — khi call API nào, khi start, khi deploy...]
**Mong đợi**: [EXPECTED]
**Thực tế**: [ACTUAL]

Log (lấy bằng: docker compose logs [service] --tail=50):
```
[PASTE LOG TẠI ĐÂY]
```

Hãy:
1. Phân tích root cause
2. Đề xuất fix cụ thể (file path + code thay đổi)
3. Giải thích tại sao lỗi xảy ra
4. Cách phòng tránh tương tự
```

---

## Lệnh debug thường dùng

```bash
# Xem trạng thái tất cả container
docker compose ps

# Xem log service (50 dòng cuối)
docker compose logs [service-name] --tail=50
docker compose logs -f [service-name]   # realtime

# Restart service (không build lại)
docker compose restart [service-name]

# Rebuild + restart 1 service
docker compose up --build -d [service-name]

# Vào container debug
docker compose exec [service-name] sh    # Alpine/Linux
docker compose exec [service-name] bash  # Ubuntu

# Kiểm tra network
docker compose exec [service-name] ping mysql
docker compose exec [service-name] ping mongodb
docker compose exec [service-name] ping kafka

# Kiểm tra env vars
docker compose exec [service-name] env | grep -E "DB_|MONGO_|KAFKA_|JWT_"

# Test health endpoint
curl http://localhost:8080/api/[prefix]/health

# Query MySQL trực tiếp
docker exec mysql mysql -uadmin -pchangeme [db_name] -e "SHOW TABLES;"

# Query MongoDB trực tiếp
docker exec mongodb mongosh [db_name] --eval "db.getCollectionNames()"
```

---

## Lỗi thường gặp trong project này

| Triệu chứng | Nguyên nhân | Fix |
|---|---|---|
| `ER_HOST_NOT_PRIVILEGED` | MySQL volume cũ với credentials khác | `docker compose down && docker volume rm expense-management_mysql-data && docker compose up -d` |
| `Table 'xxx' doesn't exist` | Service start trước MySQL init xong | `docker compose restart [service]` sau khi MySQL sẵn sàng |
| `ECONNREFUSED kafka:9092` | Kafka chưa ready | Chờ 30s hoặc restart service — có auto-retry |
| `no matching manifest for linux/arm64` | Alpine image không có ARM64 | Đổi `eclipse-temurin:17-jre-alpine` → `eclipse-temurin:17-jre` |
| `MongoNetworkError` | MongoDB chưa ready | Restart notification-service hoặc ai-service |
| Budget API trả 500 | binary(16) UUID mismatch | Dùng `UNHEX(REPLACE(uuid,'-',''))` trong raw SQL |
| Frontend render `[object Object]` | `res.data` là object, không phải string | Kiểm tra field cụ thể: `res.data.summary`, `res.data.highlights` |
| AI analyze trả raw JSON string | `chatWithTools()` trả `{text, blocks}` nhưng code parse sai | Extract `.text` trước: `const raw = aiResponse?.text ?? aiResponse` |

---

## Checklist sau khi fix

```bash
# Tất cả service Up?
docker compose ps

# Health check
curl http://localhost:8080/api/[prefix]/health

# Log sạch (không có error)?
docker compose logs [service-name] --tail=20

# Test API endpoint vừa fix
curl -X POST http://localhost:8080/api/[prefix]/[endpoint] \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer [TOKEN]" \
  -d '{"key": "value"}'
```
