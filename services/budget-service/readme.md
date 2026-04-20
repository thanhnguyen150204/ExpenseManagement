# 💰 Budget Service

Set spending limits per category/period and alert when thresholds are exceeded.

## Tech Stack (suggested)

| Component | Choice            |
| --------- | ----------------- |
| Language  | Node.js / Python  |
| Framework | Express / FastAPI |
| Database  | PostgreSQL        |

## API Endpoints

| Method | Endpoint          | Description                         |
| ------ | ----------------- | ----------------------------------- |
| GET    | `/health`         | Health check                        |
| POST   | `/budgets`        | Create budget                       |
| GET    | `/budgets`        | List budgets                        |
| GET    | `/budgets/:id`    | Get detail                          |
| PUT    | `/budgets/:id`    | Update limit                        |
| DELETE | `/budgets/:id`    | Delete budget                       |
| GET    | `/budgets/status` | All budgets status (spent vs limit) |

## Data Model

```
budgets
├── id              UUID (PK)
├── user_id         UUID
├── category_id     UUID|NULL (NULL = total budget)
├── amount_limit    DECIMAL(15,2)
├── period          weekly|monthly|yearly
├── alert_threshold INTEGER (e.g. 80 = alert at 80%)
├── is_active       BOOLEAN
├── created_at      TIMESTAMP
└── updated_at      TIMESTAMP
```

### Sample Response — GET /budgets/status

```json
[
  {
    "budget_id": "uuid",
    "category": "Food & Drink",
    "limit": 5000000,
    "spent": 3500000,
    "remaining": 1500000,
    "percentage": 70,
    "status": "on_track"
  },
  {
    "budget_id": "uuid",
    "category": "Entertainment",
    "limit": 2000000,
    "spent": 1800000,
    "remaining": 200000,
    "percentage": 90,
    "status": "warning"
  }
]
```

## Sample Code (Node.js)

```javascript
const express = require("express");
const axios = require("axios");
const app = express();
app.use(express.json());

const TX_SERVICE = "http://transaction-service:5000";
const NOTIF_SERVICE = "http://notification-service:5000";

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.get("/budgets/status", async (req, res) => {
  // 1. Get user's budgets from DB
  // 2. For each budget, call Transaction Service:
  //    GET /transactions?type=expense&category_id=xxx&start_date=...&end_date=...
  // 3. Calculate percentage = (spent / limit) * 100
  // 4. If percentage >= alert_threshold → call Notification Service
  res.json([]);
});

app.listen(5000);
```

## Inter-service Calls

| Target               | Endpoint                             | Purpose             |
| -------------------- | ------------------------------------ | ------------------- |
| Transaction Service  | `GET /transactions?type=expense&...` | Get spending totals |
| Notification Service | `POST /notifications/send`           | Send budget alerts  |

## Environment Variables

| Variable                   | Description              | Default                            |
| -------------------------- | ------------------------ | ---------------------------------- |
| `DB_HOST`                  | Database host            | `budget-db`                        |
| `TRANSACTION_SERVICE_URL`  | Transaction Service URL  | `http://transaction-service:5000`  |
| `NOTIFICATION_SERVICE_URL` | Notification Service URL | `http://notification-service:5000` |
