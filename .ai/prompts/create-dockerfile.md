# Prompt: Generate a Dockerfile

Dùng prompt này để tạo Dockerfile tối ưu cho một service.

---

## Prompt

```
Tạo Dockerfile cho service [SERVICE_NAME] trong project Expense Management.

Stack: [LANGUAGE]/[FRAMEWORK]
Location: services/[SERVICE_NAME]/
Entry point: [ENTRY_POINT]
Port bên trong container: 5000

Yêu cầu:
1. Multi-stage build (builder + runtime)
2. Base image:
   - Node.js → node:20-alpine
   - Java Spring Boot → eclipse-temurin:17 (KHÔNG dùng alpine — ARM64 compat)
   - Python → python:3.11-slim
3. Install dependencies riêng (layer caching)
4. Copy chỉ file cần thiết vào final image
5. Run as non-root user
6. WORKDIR /app
7. EXPOSE 5000
8. HEALTHCHECK --interval=30s --timeout=10s --start-period=40s \
     CMD curl -f http://localhost:5000/health || exit 1
9. Tạo .dockerignore để exclude: node_modules, .git, target/, *.log

Optimize for:
- Small image size
- Fast build (layer caching)
- Security (non-root)
- ARM64 / Apple Silicon compatible
```

---

## Mẫu Node.js (Express) — dùng cho hầu hết services

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY src/ ./src/
EXPOSE 5000
HEALTHCHECK --interval=30s --timeout=10s --start-period=20s \
  CMD wget -qO- http://localhost:5000/health || exit 1
USER node
CMD ["node", "src/index.js"]
```

## Mẫu Spring Boot — budget-service / report-service

```dockerfile
# Dùng eclipse-temurin:17 để support ARM64 Mac
FROM eclipse-temurin:17 AS builder
WORKDIR /app
COPY mvnw pom.xml ./
COPY .mvn/ .mvn/
RUN chmod +x mvnw && ./mvnw dependency:go-offline -q
COPY src/ src/
RUN ./mvnw package -DskipTests -q

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=builder /app/target/*.jar app.jar
EXPOSE 5000
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s \
  CMD curl -f http://localhost:5000/health || exit 1
ENTRYPOINT ["java", "-jar", "app.jar"]
```

## .dockerignore mẫu

```
node_modules/
.git/
target/
*.log
.env
coverage/
dist/
```
