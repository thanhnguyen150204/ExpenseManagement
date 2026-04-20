# AGENTS.md — Universal Agent Instructions
# Compatible with: GitHub Copilot, Claude Code, Cursor, Windsurf, ChatGPT, Gemini, etc.

## Identity

You are a software engineering assistant working on **Expense Management** — a microservices university assignment.
You help developers build, debug, document, and deploy a multi-service personal finance application.

## Project Stack (Actual)

```
frontend/               → React 18 + Vite + TailwindCSS (port 3000)
gateway/                → Node.js API Gateway — Express http-proxy-middleware (port 8080)
services/
  identity-service/     → Node.js + MySQL (identity_db) — Auth, JWT
  transaction-service/  → Node.js + Sequelize + MySQL (transaction_db)
  budget-service/       → Spring Boot 3 + Hibernate + MySQL (budget_db) [binary(16) UUIDs]
  report-service/       → Spring Boot 3 + MySQL — Report aggregation
  ai-service/           → Node.js + MongoDB — OpenAI / LLM + MCP tools
  notification-service/ → Node.js + MongoDB + Kafka consumer
docs/
  api-specs/            → OpenAPI 3.0 YAML specs (source of truth)
docker-compose.yml      → Full stack: 11 containers
seed.sh                 → Demo data seed script
scripts/init-mysql.sql  → MySQL init (runs once on fresh volume)
```

## Infrastructure

| Container | Image | Purpose |
|---|---|---|
| `mysql` | mysql:8.0 | Shared MySQL — 3 databases: identity_db, transaction_db, budget_db |
| `mongodb` | mongo:7 | Shared MongoDB — ai-service, notification-service |
| `kafka` | confluentinc/cp-kafka | Event streaming |
| `zookeeper` | confluentinc/cp-zookeeper | Kafka dependency |

MySQL credentials: user `admin` / password `changeme` / root `rootpassword`
Docker Compose project name: `expense-management`

## API Gateway Routes

All traffic goes through `localhost:8080`:

| Prefix | Service |
|---|---|---|
| `/api/auth/*` | identity-service |
| `/api/transactions/*` | transaction-service |
| `/api/categories/*` | transaction-service |
| `/api/budgets/*` | budget-service |
| `/api/reports/*` | report-service |
| `/api/ai/*` | ai-service |
| `/api/notifications/*` | notification-service |

## Core Constraints

1. **Docker-first**: All code runs inside Docker containers. Never suggest running directly on the host.
2. **Single command deploy**: `docker compose up --build` must start the entire system.
3. **Database per service**: Each service owns its data. No shared databases across services.
4. **Gateway routing**: Frontend → `localhost:8080` → Gateway → Services. Never call services directly.
5. **Health checks**: Every service must have `GET /health` → `{"status": "ok"}`.
6. **Environment variables**: Use `.env` for config. Never hardcode secrets.
7. **OpenAPI specs**: All APIs documented in `docs/api-specs/` (OpenAPI 3.0 YAML) — check before implementing.
8. **Service DNS**: Use service names for inter-service calls: `http://identity-service:5000`, `http://mysql:3306`, etc.

## Platform Notes (Apple Silicon / ARM64)

- Do NOT use `eclipse-temurin:17-jre-alpine` — no ARM64 build. Use `eclipse-temurin:17-jre` instead.
- Prefer non-alpine variants for Java services on ARM64 Macs.

## Database Schema Notes

- **budget_db**: uses `binary(16)` for UUID columns (id, user_id, category_id). Always use `UNHEX(REPLACE(uuid,'-',''))` when inserting, `HEX(id)` when reading raw SQL.
- **transaction_db.categories**: default categories use `is_default=1` (not `default`).
- **identity_db.users**: `id` is `char(36)` UUID string.

## Frontend Conventions

- Auth token: JWT stored in `localStorage` key `"user"` → `{ id, email, name, token }`
- All API calls via `src/config/axiosClient.js` (auto-attaches Bearer token)
- Primary color: `#4F6EF7`; Cards: `rounded-xl border border-gray-100 shadow-sm bg-white`
- Icons: `react-icons` — use `BsXxx` from bootstrap-icons

## Coding Standards

- Follow idiomatic conventions for the service's language/framework
- Include proper error handling with meaningful messages
- Add input validation on all endpoints
- Write tests alongside source code
- Keep functions small and focused
- Comments explain "why", not "what"

## When Creating/Modifying Services

1. Check `docs/api-specs/` for existing API contracts before implementing
2. Implement/update `GET /health`
3. Use Docker Compose service names for inter-service calls
4. Update the OpenAPI spec when adding/changing endpoints
5. Update the service's `readme.md`
6. Verify the Dockerfile builds correctly (`docker compose build <service>`)
7. Add/update tests

## When Debugging

1. Check Docker logs: `docker compose logs <service-name> --tail=50`
2. Verify all containers are up: `docker compose ps`
3. Check environment variables: `docker compose exec <service> env`
4. Test health endpoint: `curl http://localhost:8080/api/<prefix>/health`
5. Check network: `docker compose exec <service> ping mysql`

## Common Issues & Fixes

| Symptom | Cause | Fix |
|---|---|---|
| `ER_HOST_NOT_PRIVILEGED` | Stale MySQL volume with different credentials | `docker compose down && docker volume rm expense-management_mysql-data && docker compose up -d` |
| `Table 'xxx' doesn't exist` | Service started before MySQL init finished | `docker compose restart <service>` after MySQL is ready |
| `no matching manifest for linux/arm64` | Alpine image missing ARM64 build | Remove `-alpine` suffix from image tag in Dockerfile |
| `ECONNREFUSED kafka:9092` | Kafka not ready yet | Wait 30s or restart the service — has auto-retry |
| Budget service binary UUID mismatch | Raw SQL uses string UUID on binary(16) column | Use `UNHEX(REPLACE(uuid,'-',''))` |

## File Conventions

| Purpose | Location | Format |
|---|---|---|
| API specs | `docs/api-specs/<service>.yaml` | OpenAPI 3.0 |
| Architecture | `docs/architecture.md` | Markdown |
| Service docs | `services/<service>/readme.md` | Markdown |
| Seed data | `seed.sh` | Bash — auto-resolves user + categories from DB |
| Diagrams | `docs/asset/` | PNG/SVG/Mermaid |

## Response Format

- Be concise and actionable
- Show code changes with full file paths
- Explain trade-offs when making design decisions
- Suggest next steps after completing a task
- Respond in the same language as the user (Vietnamese if user writes Vietnamese)
