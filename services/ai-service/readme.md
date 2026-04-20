# AI Service

Trợ lý tài chính thông minh — phân tích chi tiêu, dự đoán xu hướng, tự động phân loại giao dịch và hỗ trợ chat hỏi đáp về tài chính cá nhân.

## Overview

Service này đóng vai trò bộ não AI của hệ thống Expense Management:

**Business Domain:** Phân tích và tư vấn tài chính cá nhân bằng LLM.

**Operations:**
- Tiếp nhận yêu cầu từ Gateway.
- Sử dụng **MCP (Model Context Protocol)** để tự động gọi Transaction Service & Budget Service lấy dữ liệu thực.
- Gửi dữ liệu + prompt đến LLM (OpenRouter/OpenAI) để sinh phân tích.
- Lưu lịch sử vào MongoDB.
- Publish event lên Kafka (`ai.insight`) sau mỗi lần phân tích.

## Tech Stack

| Component | Choice |
|---|---|
| Language | **Node.js** (v20-alpine) |
| Framework | Express 5 |
| Database | MongoDB 7 (lưu lịch sử chat/analyze/predict) |
| LLM | OpenRouter API (OpenAI compatible) |
| Tools | MCP Engine — tự động gọi Transaction & Budget service |
| Messaging | Kafka (producer — publish `ai.insight`) |
| Validation | Joi |
| Libraries | axios, mongoose, openai, kafkajs, helmet, morgan |

## API Endpoints

### 1. System
| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Kiểm tra trạng thái service |

### 2. AI Features
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/ai/chat` | — | Chat hỏi đáp tài chính với AI |
| POST | `/api/ai/analyze` | — | Phân tích thu chi theo tháng/năm |
| POST | `/api/ai/predict` | — | Dự đoán chi tiêu tháng tới |
| POST | `/api/ai/categorize` | — | Tự động phân loại giao dịch từ mô tả |

### 3. History
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/ai/history/chat?user_id=` | Lấy lịch sử chat |
| DELETE | `/api/ai/history/chat?user_id=` | Xóa lịch sử chat |
| GET | `/api/ai/history/analyze?user_id=` | Lịch sử phân tích |
| GET | `/api/ai/history/predict?user_id=` | Lịch sử dự đoán |

### Sample Request & Response

**POST /api/ai/categorize**
```json
// Request
{ "description": "Ăn trưa văn phòng" }

// Response
{
  "success": true,
  "data": {
    "suggested_category": "Food & Drink",
    "display_category": "Ăn uống",
    "confidence": 0.92
  }
}
```

**POST /api/ai/analyze**
```json
// Request
{ "user_id": "uuid", "month": 4, "year": 2026 }

// Response
{
  "success": true,
  "data": {
    "summary": "Trong tháng 4/2026, bạn ghi nhận tổng thu 26.000.000đ...",
    "highlights": ["Housing chiếm 51,5% tổng chi", "Food & Drink: 1.930.000đ"],
    "suggestions": ["Rà soát chi phí điện/nước", "Đặt hạn mức tuần cho Food & Drink"]
  }
}
```

**POST /api/ai/predict**
```json
// Request
{ "user_id": "uuid", "months_history": 3 }

// Response
{
  "success": true,
  "data": {
    "predicted_expense": 13000000,
    "predicted_income": 26000000,
    "by_category": [{"category": "Housing", "predicted": 5450000}],
    "note": "Dựa trên xu hướng 3 tháng gần nhất..."
  }
}
```

**POST /api/ai/chat**
```json
// Request
{ "user_id": "uuid", "message": "Tháng này tôi chi bao nhiêu tiền ăn?" }

// Response
{
  "success": true,
  "data": {
    "reply": "Trong tháng 4/2026, bạn đã chi 1.930.000đ cho nhóm Food & Drink...",
    "blocks": [],
    "tools_used": ["fetchTransactions", "fetchBalance"]
  }
}
```

## Project Structure

```
ai-service/
├── src/
│   ├── index.js                  # Express app — kết nối MongoDB, start server
│   ├── routes/
│   │   ├── health.routes.js      # GET /health
│   │   ├── ai.routes.js          # POST /api/ai/*
│   │   └── history.routes.js     # GET|DELETE /api/ai/history/*
│   ├── controllers/
│   │   └── ai.controller.js      # chatAI, categorize, analyze, predict
│   ├── mcp/
│   │   ├── engine.js             # MCP executor — chatWithTools, chatWithToolsStructured
│   │   ├── schema.js             # Tool definitions cho LLM
│   │   └── clients/
│   │       ├── transaction.mcp.js # Gọi Transaction Service
│   │       └── budget.mcp.js     # Gọi Budget Service
│   ├── config/
│   │   ├── db.js                 # Kết nối MongoDB
│   │   ├── ai-manager.js         # Quản lý LLM client
│   │   └── openrouter.js         # OpenRouter API config
│   ├── models/
│   │   ├── ChatHistory.js        # Mongoose schema lịch sử chat
│   │   ├── AnalyzeHistory.js     # Mongoose schema lịch sử analyze
│   │   └── PredictHistory.js     # Mongoose schema lịch sử predict
│   ├── prompts/
│   │   ├── categorize.js         # System prompt cho categorize
│   │   ├── analyze.js            # System prompt cho analyze
│   │   ├── predict.js            # System prompt cho predict
│   │   └── chat.js               # System prompt cho chat
│   ├── validators/
│   │   └── ai.validator.js       # Joi schemas
│   ├── middlewares/
│   │   └── validate.js           # Joi validation middleware
│   ├── kafka/
│   │   └── producer.js           # Kafka producer — publish ai.insight
│   └── utils/
│       └── response.js           # success(), error() helpers
├── Dockerfile
├── package.json
└── readme.md
```

## Inter-service Calls (qua MCP Engine)

| Target | Endpoint | Mục đích |
|---|---|---|
| transaction-service | `GET /transactions` | Lấy danh sách giao dịch để phân tích |
| transaction-service | `GET /transactions/balance` | Lấy tổng thu/chi/số dư |
| budget-service | `GET /budgets` | Lấy ngân sách của user |
| budget-service | `GET /budgets/status` | Lấy trạng thái ngân sách |

Gọi qua internal header `x-internal-secret` để bypass JWT.

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `PORT` | Cổng chạy service | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://mongodb:27017/ai_history_db` |
| `OPENROUTER_API_KEY` | API key OpenRouter | _(bắt buộc)_ |
| `OPENROUTER_MODEL` | Model LLM sử dụng | `openai/gpt-4o-mini` |
| `TRANSACTION_SERVICE_URL` | URL Transaction Service | `http://transaction-service:5000` |
| `BUDGET_SERVICE_URL` | URL Budget Service | `http://budget-service:5000` |
| `JWT_SECRET` | Secret để gọi internal API | _(từ .env chung)_ |
| `KAFKA_BROKERS` | Kafka broker address | `kafka:9092` |

## Running Locally

```bash
# Từ project root — chạy toàn bộ stack
docker compose up --build

# Rebuild riêng service này
docker compose up --build -d ai-service

# Xem logs
docker compose logs -f ai-service
```

## Testing

```bash
# Health check
curl http://localhost:8080/api/ai/health

# Categorize
curl -X POST http://localhost:8080/api/ai/categorize \
  -H "Content-Type: application/json" \
  -d '{"description": "Ăn trưa văn phòng"}'

# Analyze tháng 4/2026
curl -X POST http://localhost:8080/api/ai/analyze \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"user_id": "<USER_ID>", "month": 4, "year": 2026}'

# Chat
curl -X POST http://localhost:8080/api/ai/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"user_id": "<USER_ID>", "message": "Tháng này tôi tiêu bao nhiêu?"}'

# Lấy lịch sử chat
curl "http://localhost:8080/api/ai/history/chat?user_id=<USER_ID>" \
  -H "Authorization: Bearer <TOKEN>"
```

Full API specification: `docs/api-specs/ai-service.yaml`

## Tech Stack (suggested)

| Component | Choice                                      |
| --------- | ------------------------------------------- |
| Language  | **Python** (recommended for AI ecosystem)   |
| Framework | FastAPI                                     |
| AI/LLM    | OpenAI API / Google Gemini / Ollama (local) |

## API Endpoints

| Method | Endpoint         | Description                      |
| ------ | ---------------- | -------------------------------- |
| GET    | `/health`        | Health check                     |
| POST   | `/ai/analyze`    | Analyze spending habits          |
| POST   | `/ai/predict`    | Predict next month's spending    |
| POST   | `/ai/suggest`    | Savings suggestions              |
| POST   | `/ai/categorize` | Auto-categorize from description |
| GET    | `/ai/insights`   | Aggregated insights & anomalies  |

### Sample Responses

**POST /ai/categorize** `{ "description": "Grab to work" }`

```json
{ "suggested_category": "Transport", "confidence": 0.95 }
```

**POST /ai/analyze** `{ "month": 3, "year": 2026 }`

```json
{
  "analysis": "Your spending is 15M VND this month...",
  "highlights": ["Entertainment up 150% from last month"],
  "suggestions": ["Reduce eating out to save 1-2M/month"]
}
```

## Sample Code (Python + FastAPI)

```python
from fastapi import FastAPI, Header
import httpx, os

app = FastAPI(title="AI Service")
TX_SERVICE = os.getenv("TRANSACTION_SERVICE_URL", "http://transaction-service:5000")

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/ai/categorize")
async def categorize(description: str):
    keywords = {
        "Food": ["lunch", "dinner", "coffee", "restaurant"],
        "Transport": ["grab", "taxi", "fuel", "uber"],
        "Entertainment": ["netflix", "game", "movie", "spotify"],
    }
    desc = description.lower()
    for cat, words in keywords.items():
        if any(w in desc for w in words):
            return {"suggested_category": cat, "confidence": 0.85}
    return {"suggested_category": "Other", "confidence": 0.5}

@app.post("/ai/analyze")
async def analyze(month: int, year: int, authorization: str = Header(...)):
    # 1. Fetch transactions from Transaction Service
    # 2. Build prompt with spending data
    # 3. Call OpenAI / Gemini API
    # 4. Return structured analysis
    return {"analysis": "...", "suggestions": []}
```

**Dependencies:** `fastapi uvicorn httpx openai` or `google-generativeai`

## Inter-service Calls

| Target              | Endpoint                | Purpose                          |
| ------------------- | ----------------------- | -------------------------------- |
| Transaction Service | `GET /transactions?...` | Fetch spending data for analysis |

## Environment Variables

| Variable                  | Description             | Default                           |
| ------------------------- | ----------------------- | --------------------------------- |
| `TRANSACTION_SERVICE_URL` | Transaction Service URL | `http://transaction-service:5000` |
| `OPENAI_API_KEY`          | OpenAI API key          | _(optional)_                      |
| `GEMINI_API_KEY`          | Google Gemini API key   | _(optional)_                      |

## Notes

- Start with **keyword matching** for categorization, upgrade to LLM later
- Consider **Gemini** (free tier) or **Ollama** (local) to avoid API costs
- **Cache results** to avoid repeated AI calls for the same data
