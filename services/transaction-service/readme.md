# Transaction Service

Core service — manages income/expense transactions and categories.

## Tech Stack (suggested)

| Component | Choice            |
| --------- | ----------------- |
| Language  | Python / Node.js  |
| Framework | FastAPI / Express |
| Database  | PostgreSQL        |

## API Endpoints

### Transactions

| Method | Endpoint                | Description            |
| ------ | ----------------------- | ---------------------- |
| GET    | `/health`               | Health check           |
| POST   | `/transactions`         | Create transaction     |
| GET    | `/transactions`         | List (with filters)    |
| GET    | `/transactions/:id`     | Get detail             |
| PUT    | `/transactions/:id`     | Update                 |
| DELETE | `/transactions/:id`     | Delete                 |
| GET    | `/transactions/balance` | Total income - expense |

**Query params:** `?type=income|expense` `&category_id=` `&start_date=` `&end_date=` `&limit=20` `&offset=0`

### Categories

| Method | Endpoint          | Description            |
| ------ | ----------------- | ---------------------- |
| GET    | `/categories`     | List all categories    |
| POST   | `/categories`     | Create custom category |
| PUT    | `/categories/:id` | Update                 |
| DELETE | `/categories/:id` | Delete (custom only)   |

## Data Model

```
transactions                          categories
├── id              UUID (PK)         ├── id          UUID (PK)
├── user_id         UUID              ├── user_id     UUID|NULL (NULL=default)
├── category_id     UUID (FK) ──────→ ├── name        VARCHAR ("Food")
├── type            income|expense    ├── icon        VARCHAR
├── amount          DECIMAL(15,2)     ├── color       VARCHAR ("#FF6B6B")
├── currency        VARCHAR(3)        ├── type        income|expense
├── description     TEXT              ├── is_default  BOOLEAN
├── transaction_date DATE             └── created_at  TIMESTAMP
├── payment_method  cash|card|bank|e_wallet
├── note            TEXT
├── created_at      TIMESTAMP
└── updated_at      TIMESTAMP
```

### Default Categories (seed data)

| Name          | Type    |
| ------------- | ------- |
| Food & Drink  | expense |
| Transport     | expense |
| Housing       | expense |
| Entertainment | expense |
| Shopping      | expense |
| Education     | expense |
| Health        | expense |
| Salary        | income  |
| Bonus         | income  |
| Investment    | income  |

## Sample Code (Python + FastAPI)

```python
from fastapi import FastAPI, Query
from pydantic import BaseModel
from datetime import date
from typing import Optional
from enum import Enum

app = FastAPI(title="Transaction Service")

class TxType(str, Enum):
    income = "income"
    expense = "expense"

class TransactionCreate(BaseModel):
    category_id: str
    type: TxType
    amount: float
    description: Optional[str] = None
    transaction_date: date
    payment_method: str = "cash"

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/transactions", status_code=201)
def create(data: TransactionCreate):
    # TODO: get user_id from JWT, save to DB
    return {"id": "uuid", **data.dict()}

@app.get("/transactions")
def list_tx(type: Optional[TxType] = None, start_date: Optional[date] = None,
            end_date: Optional[date] = None, limit: int = 20, offset: int = 0):
    return {"data": [], "total": 0}

@app.get("/transactions/balance")
def balance():
    return {"income": 0, "expense": 0, "balance": 0}
```

**Dependencies:** `fastapi uvicorn psycopg2-binary`

## Environment Variables

| Variable  | Description   | Default          |
| --------- | ------------- | ---------------- |
| `DB_HOST` | Database host | `transaction-db` |
| `DB_NAME` | Database name | `transaction_db` |

## Notes

- This is the **core service** — Budget, Report, and AI services depend on it
- Seed **default categories** on DB initialization
- Support both `income` and `expense` transaction types
