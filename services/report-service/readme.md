# 📊 Report Service

Aggregates transaction data into summaries, category breakdowns, and trends.

## Tech Stack (suggested)

| Component | Choice                                          |
| --------- | ----------------------------------------------- |
| Language  | Python / Node.js                                |
| Framework | FastAPI / Express                               |
| Database  | None (aggregation service) or Redis for caching |

## API Endpoints

| Method | Endpoint               | Description                      | 
| ------ | ---------------------- | -------------------------------- | 
| GET    | `/health`              | Health check                     |
| GET    | `/reports/summary`     | Income/expense summary by period |
| GET    | `/reports/by-category` | Breakdown by category            |
| GET    | `/reports/trends`      | Monthly trends over N months     |
| GET    | `/reports/daily`       | Daily breakdown for a month      |

**Query params:**

- `/reports/summary?period=monthly&month=3&year=2026`
- `/reports/by-category?start_date=2026-03-01&end_date=2026-03-31`
- `/reports/trends?months=6`

### Sample Responses

**GET /reports/summary**

```json
{
  "total_income": 20000000,
  "total_expense": 15000000,
  "net_balance": 5000000,
  "saving_rate": 25.0,
  "transaction_count": 87
}
```

**GET /reports/by-category**

```json
[
  { "category": "Food", "total": 4500000, "percentage": 30 },
  { "category": "Transport", "total": 3000000, "percentage": 20 }
]
```

**GET /reports/trends**

```json
[
  { "month": "2025-10", "income": 18000000, "expense": 14000000 },
  { "month": "2025-11", "income": 20000000, "expense": 16000000 }
]
```

## Sample Code (Node.js)

```javascript
const express = require("express");
const axios = require("axios");
const app = express();

const TX_SERVICE = "http://transaction-service:5000";

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.get("/reports/summary", async (req, res) => {
  const { month, year } = req.query;
  res.json({ total_income: 0, total_expense: 0, net_balance: 0 });
});

app.get("/reports/by-category", async (req, res) => {
  res.json([]);
});

app.listen(5000);
```

## Inter-service Calls

| Target              | Endpoint                | Purpose                    |
| ------------------- | ----------------------- | -------------------------- |
| Transaction Service | `GET /transactions?...` | Fetch raw transaction data |

## Environment Variables

| Variable                  | Description             | Default                           |
| ------------------------- | ----------------------- | --------------------------------- |
| `TRANSACTION_SERVICE_URL` | Transaction Service URL | `http://transaction-service:5000` |

## Notes

- **No own database** — this is a pure aggregation service
- Consider **Redis caching** to avoid repeated calls to Transaction Service
- Frontend uses this data to render **charts** (Chart.js, Recharts, etc.)
