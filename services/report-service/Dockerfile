# ==============================================
# Report Service — Dockerfile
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

FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY src/ ./src/
EXPOSE 5000
CMD ["node", "src/index.js"]