# Identity Service

User authentication, authorization, and profile management.

## Tech Stack (suggested)

| Component | Choice            |
| --------- | ----------------- |
| Language  | Node.js / Python  |
| Framework | Express / FastAPI |
| Database  | PostgreSQL        |

## API Endpoints

| Method | Endpoint              | Description           | Auth |
| ------ | --------------------- | --------------------- | ---- |
| GET    | `/health`             | Health check          | ❌   |
| POST   | `/auth/register`      | Register new user     | ❌   |
| POST   | `/auth/login`         | Login → JWT token     | ❌   |
| POST   | `/auth/refresh`       | Refresh access token  | 🔑   |
| GET    | `/auth/me`            | Get current user info | 🔑   |
| PUT    | `/users/:id`          | Update profile        | 🔑   |
| PUT    | `/users/:id/password` | Change password       | 🔑   |

## Data Model

```
users
├── id            UUID (PK)
├── email         VARCHAR (UNIQUE)
├── password      VARCHAR (bcrypt hashed)
├── name          VARCHAR
├── avatar_url    VARCHAR
├── created_at    TIMESTAMP
└── updated_at    TIMESTAMP
```

## Sample Code (Node.js)

```javascript
const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const app = express();
app.use(express.json());

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.post("/auth/register", async (req, res) => {
  const { email, password, name } = req.body;
  const hashed = await bcrypt.hash(password, 10);
  // TODO: save to DB
  const token = jwt.sign({ userId: "id" }, process.env.JWT_SECRET, {
    expiresIn: "24h",
  });
  res.status(201).json({ token });
});

app.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;
  // TODO: find user, verify password
  const token = jwt.sign({ userId: "id" }, process.env.JWT_SECRET, {
    expiresIn: "24h",
  });
  res.json({ token });
});

app.listen(5000);
```

**Dependencies:** `express jsonwebtoken bcrypt pg`

## Environment Variables

| Variable     | Description     | Default       |
| ------------ | --------------- | ------------- |
| `JWT_SECRET` | JWT signing key | _(required)_  |
| `DB_HOST`    | Database host   | `identity-db` |
| `DB_NAME`    | Database name   | `identity_db` |

## Notes

- Always **hash passwords** with bcrypt before saving
- `JWT_SECRET` must match the Gateway's secret
- Other services call `GET /auth/me` with `Authorization: Bearer <token>` to verify users
