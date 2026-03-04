# ==============================================
# Transaction Service — Dockerfile
# Chọn 1 trong các template bên dưới, uncomment và chỉnh sửa
# ==============================================
#
# ── Node.js (Express) ──
# FROM node:20-alpine
# WORKDIR /app
# COPY package*.json ./
# RUN npm ci --production
# COPY src/ ./src/
# EXPOSE 5000
# CMD ["node", "src/index.js"]
#
# ── Python (FastAPI) ──
# FROM python:3.12-slim
# WORKDIR /app
# COPY requirements.txt .
# RUN pip install --no-cache-dir -r requirements.txt
# COPY src/ ./src/
# EXPOSE 5000
# CMD ["uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "5000"]
#
# ── Java (Spring Boot) ──
# FROM maven:3.9-eclipse-temurin-21 AS builder
# WORKDIR /app
# COPY pom.xml .
# RUN mvn dependency:go-offline
# COPY src/ ./src/
# RUN mvn package -DskipTests
# FROM eclipse-temurin:21-jre-alpine
# COPY --from=builder /app/target/*.jar app.jar
# EXPOSE 5000
# CMD ["java", "-jar", "app.jar"]

# TODO: Uncomment template phù hợp với tech stack bạn chọn
FROM scratch
