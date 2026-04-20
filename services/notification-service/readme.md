# Notification Service

Manages in-app notifications — budget alerts, reminders, and summaries.

## Tech Stack (suggested)

| Component | Choice            |
| --------- | ----------------- |
| Language  | Node.js / Python  |
| Framework | Express / FastAPI |
| Database  | PostgreSQL        |

## API Endpoints

| Method | Endpoint                      | Description                      |
| ------ | ----------------------------- | -------------------------------- |
| GET    | `/health`                     | Health check                     |
| POST   | `/notifications/send`         | Send notification (internal API) |
| GET    | `/notifications`              | List user's notifications        |
| GET    | `/notifications/unread-count` | Unread count (for badge)         |
| PUT    | `/notifications/:id/read`     | Mark as read                     |
| PUT    | `/notifications/read-all`     | Mark all as read                 |
| DELETE | `/notifications/:id`          | Delete notification              |

## Data Model

```
notifications
├── id          UUID (PK)
├── user_id     UUID
├── type        budget_alert|daily_reminder|weekly_summary|ai_insight
├── title       VARCHAR
├── message     TEXT
├── data        JSONB (extra payload)
├── is_read     BOOLEAN (default: false)
└── created_at  TIMESTAMP
```

### Notification Types

| Type             | Triggered By   | Example                                |
| ---------------- | -------------- | -------------------------------------- |
| `budget_alert`   | Budget Service | "Food budget at 90%"                   |
| `daily_reminder` | Cron job       | "Don't forget to log today's expenses" |
| `weekly_summary` | Cron job       | "This week you spent 3.5M VND"         |
| `ai_insight`     | AI Service     | "Entertainment spending up 150%"       |

### Sample Response — GET /notifications

```json
{
  "data": [
    {
      "id": "uuid",
      "type": "budget_alert",
      "title": "Food budget almost exceeded",
      "message": "You've spent 4.2M / 5M VND (84%)",
      "is_read": false,
      "created_at": "2026-03-04T15:30:00Z"
    }
  ],
  "unread_count": 3
}
```

## Sample Code (Node.js)

```javascript
const express = require("express");
const app = express();
app.use(express.json());

app.get("/health", (req, res) => res.json({ status: "ok" }));

// Internal API — called by other services
app.post("/notifications/send", async (req, res) => {
  const { user_id, type, title, message, data } = req.body;
  // Save to DB
  res.status(201).json({ id: "uuid", status: "sent" });
});

app.get("/notifications", async (req, res) => {
  // Query by user_id from JWT, ordered by created_at DESC
  res.json({ data: [], unread_count: 0 });
});

app.put("/notifications/:id/read", async (req, res) => {
  // UPDATE SET is_read = true WHERE id = :id
  res.json({ success: true });
});

app.listen(5000);
```

### How other services send notifications

```javascript
// Example from Budget Service:
await axios.post("http://notification-service:5000/notifications/send", {
  user_id: "uuid",
  type: "budget_alert",
  title: "Food budget at 90%",
  message: "You have spent 4.5M / 5M VND",
  data: { budget_id: "uuid", percentage: 90 },
});
```

## Environment Variables

| Variable  | Description   | Default           |
| --------- | ------------- | ----------------- |
| `DB_HOST` | Database host | `notification-db` |
| `DB_NAME` | Database name | `notification_db` |

## Notes

- `POST /notifications/send` is an **internal API** — not exposed to frontend via Gateway
- Consider **WebSocket** for real-time push to frontend
- Add **cron jobs** (node-cron / APScheduler) for daily reminders & weekly summaries
