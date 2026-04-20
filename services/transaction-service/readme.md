# Transaction Service

Core service of the Expense Management System. Manages income and expense transactions along with their respective categories.

## Tech Stack

- **Language:** Node.js
- **Framework:** Express.js
- **Database:** MySQL
- **ORM:** Sequelize
- **Validation:** Joi

## API Endpoints

### 1. System
| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Application health check |

### 2. Categories
| Method | Endpoint | Description |
|---|---|---|
| GET | `/categories` | List categories (filter: `?type=income` or `expense`) |
| POST | `/categories` | Create a custom category |
| PUT | `/categories/:id` | Update a custom category |
| DELETE | `/categories/:id` | Delete a custom category |

### 3. Transactions
| Method | Endpoint | Description |
|---|---|---|
| GET | `/transactions` | List transactions |
| GET | `/transactions/:id` | Get transaction details |
| POST | `/transactions` | Create a transaction |
| PUT | `/transactions/:id` | Update a transaction |
| DELETE | `/transactions/:id` | Delete a transaction |
| GET | `/transactions/balance` | Get total income, expense, and balance |

**Transaction Filters & Pagination (Query Params):**
- `type`: income or expense
- `category_id`: UUID
- `user_id`: UUID
- `start_date`: YYYY-MM-DD
- `end_date`: YYYY-MM-DD
- `limit`: Default 20
- `offset`: Default 0

## Data Models

**Category**
- `id` (UUID, Primary Key)
- `user_id` (UUID, Nullable for default categories)
- `name` (String, Max 100)
- `icon` (String, Max 50)
- `color` (String, Hex format)
- `type` (Enum: income, expense)
- `is_default` (Boolean)

**Transaction**
- `id` (UUID, Primary Key)
- `user_id` (UUID)
- `category_id` (UUID, Foreign Key)
- `type` (Enum: income, expense)
- `amount` (Decimal)
- `currency` (String, default: VND)
- `description` (Text)
- `transaction_date` (Date)
- `payment_method` (Enum: cash, card, bank, e_wallet)
- `note` (Text)

## Setup and Run

1. Install dependencies:
   ```bash
   yarn install
   ```

2. Make sure the MySQL database is running (configured via the main `docker-compose.yml`), then configure the `.env` file based on `.env.example`.

3. Start the development server:
   ```bash
   yarn dev
   ```

## Notes
- Sequelize automatically synchronizes the database tables on startup.
- Default categories are seeded automatically if the categories table is empty.
- Default categories cannot be modified or deleted by users.
