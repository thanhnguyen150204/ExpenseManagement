# 🚪 API Gateway

Single entry point — routes requests, verifies JWT, handles CORS.

## Tech Stack (suggested)

| Component | Choice                              |
| --------- | ----------------------------------- |
| Approach  | Express (Node.js) / Nginx / FastAPI |

## Routing Table

| External Path          | Target Service       | Internal URL                                       |
| ---------------------- | -------------------- | -------------------------------------------------- |
| `/api/auth/*`          | Identity Service     | `http://identity-service:5000/auth/*`              |
| `/api/users/*`         | Identity Service     | `http://identity-service:5000/users/*`             |
| `/api/transactions/*`  | Transaction Service  | `http://transaction-service:5000/transactions/*`   |
| `/api/categories/*`    | Transaction Service  | `http://transaction-service:5000/categories/*`     |
| `/api/budgets/*`       | Budget Service       | `http://budget-service:5000/budgets/*`             |
| `/api/reports/*`       | Report Service       | `http://report-service:5000/reports/*`             |
| `/api/ai/*`            | AI Service           | `http://ai-service:5000/ai/*`                      |
| `/api/notifications/*` | Notification Service | `http://notification-service:5000/notifications/*` |

**Public routes (no JWT):** `POST /api/auth/register`, `POST /api/auth/login`, `GET /*/health`

## Sample Code (Node.js + Express)

```javascript
const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const app = express();
app.use(cors());

// JWT middleware — skip public routes
app.use((req, res, next) => {
  const publicPaths = ["/api/auth/login", "/api/auth/register"];
  if (publicPaths.includes(req.path) || req.path.endsWith("/health"))
    return next();
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "No token" });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
});

// Proxy routes
const routes = {
  "/api/auth": "http://identity-service:5000",
  "/api/users": "http://identity-service:5000",
  "/api/transactions": "http://transaction-service:5000",
  "/api/categories": "http://transaction-service:5000",
  "/api/budgets": "http://budget-service:5000",
  "/api/reports": "http://report-service:5000",
  "/api/ai": "http://ai-service:5000",
  "/api/notifications": "http://notification-service:5000",
};

Object.entries(routes).forEach(([path, target]) => {
  app.use(
    path,
    createProxyMiddleware({
      target,
      changeOrigin: true,
      pathRewrite: { [`^${path}`]: path.replace("/api", "") },
    }),
  );
});

app.listen(8000);
```

**Dependencies:** `express http-proxy-middleware cors jsonwebtoken`

## Environment Variables

| Variable     | Description                                   | Default      |
| ------------ | --------------------------------------------- | ------------ |
| `JWT_SECRET` | JWT signing key (must match Identity Service) | _(required)_ |

## Notes

- Exposes port **8080** externally, runs on **8000** internally
- Frontend only needs one URL: `http://localhost:8080/api/...`
- `JWT_SECRET` must be **identical** across Gateway and Identity Service
