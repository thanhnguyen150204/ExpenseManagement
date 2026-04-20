# 🤖 AI Service

Smart spending analysis — predictions, savings suggestions, auto-categorization.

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
