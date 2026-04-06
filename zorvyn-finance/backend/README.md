# Zorvyn Finance Dashboard — Backend API

A role-based finance dashboard backend built with **Node.js**, **Express**, **Sequelize**, and **SQLite**.  
Inspired by the product thinking behind [Rocket Money](https://www.rocketmoney.com/) and [MProfit](https://www.mprofit.in/).

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Project Structure](#project-structure)
3. [Quick Start](#quick-start)
4. [Seed Data](#seed-data)
5. [API Reference](#api-reference)
6. [Role & Permission Model](#role--permission-model)
7. [Data Model](#data-model)
8. [Design Decisions & Assumptions](#design-decisions--assumptions)
9. [Testing](#testing)
10. [Optional Enhancements Included](#optional-enhancements-included)

---

## Tech Stack

| Layer       | Choice              | Reason                                                       |
|-------------|---------------------|--------------------------------------------------------------|
| Runtime     | Node.js             | Fast, async-friendly, great ecosystem for REST APIs          |
| Framework   | Express 4           | Minimal, flexible, well understood                           |
| ORM         | Sequelize 6         | Supports SQLite out of the box, easy to swap to Postgres     |
| Database    | SQLite              | Zero-config local persistence; swap dialect for production   |
| Auth        | JWT (jsonwebtoken)  | Stateless, no session storage needed                         |
| Validation  | express-validator   | Declarative, composable input schemas                        |
| Hashing     | bcryptjs            | Industry standard for password hashing                       |
| Logging     | Winston             | Structured logs, easy to extend to file/cloud transports     |
| Testing     | Jest + Supertest    | Full HTTP integration tests with an in-memory SQLite DB      |
| Security    | Helmet + CORS       | HTTP headers hardening, cross-origin request control         |
| Rate limit  | express-rate-limit  | Basic DoS protection on all /api routes                      |

---

## Project Structure

```
backend/
├── .env                        # Environment variables (gitignored in production)
├── .env.example                # Template for environment setup
├── package.json
├── data/                       # SQLite database file (auto-created)
│   └── finance.db
├── tests/
│   ├── setup.js                # In-memory DB setup for tests
│   ├── auth.test.js
│   ├── transactions.test.js
│   └── dashboard.test.js
└── src/
    ├── server.js               # Entry point — starts the HTTP server
    ├── app.js                  # Express app wiring (middleware, routes, error handler)
    ├── config/
    │   ├── constants.js        # Roles, permissions, categories, status enums
    │   └── database.js         # Sequelize instance + connectDB()
    ├── models/
    │   ├── index.js            # Associations (User hasMany Transaction)
    │   ├── User.js             # User model with bcrypt hooks
    │   └── Transaction.js      # Transaction model with soft-delete
    ├── middleware/
    │   ├── authenticate.js     # JWT verification → req.user
    │   ├── authorize.js        # Permission-based access gates
    │   ├── errorHandler.js     # Centralized error handler
    │   └── validate.js         # express-validator result runner
    ├── validators/
    │   ├── authValidators.js   # Schemas for login, register, update user
    │   └── transactionValidators.js
    ├── services/
    │   ├── authService.js      # loginUser(), generateToken()
    │   ├── userService.js      # User CRUD with business rules
    │   ├── transactionService.js
    │   └── dashboardService.js # All aggregations and analytics
    ├── controllers/
    │   ├── authController.js
    │   ├── userController.js
    │   ├── transactionController.js
    │   └── dashboardController.js
    ├── routes/
    │   ├── index.js            # Mounts all route modules under /api
    │   ├── auth.routes.js
    │   ├── user.routes.js
    │   ├── transaction.routes.js
    │   └── dashboard.routes.js
    └── utils/
        ├── logger.js           # Winston logger
        ├── response.js         # sendSuccess() / sendError() helpers
        └── seeder.js           # Demo data seeder
```

---

## Quick Start

### Prerequisites

- Node.js >= 18
- npm >= 9

### Installation

```bash
# 1. Enter the backend directory
cd zorvyn-finance/backend

# 2. Install dependencies
npm install

# 3. Set up environment (copy and edit as needed)
cp .env.example .env

# 4. Seed the database with demo users and 6 months of sample transactions
npm run seed

# 5. Start the development server (with auto-reload)
npm run dev

# OR start in production mode
npm start
```

Server starts at: `http://localhost:3000`

Health check: `GET http://localhost:3000/health`

---

## Seed Data

After running `npm run seed`, the following users are available:

| Role    | Email                  | Password    |
|---------|------------------------|-------------|
| Admin   | admin@zorvyn.com       | password123 |
| Analyst | analyst@zorvyn.com     | password123 |
| Viewer  | viewer@zorvyn.com      | password123 |

6 months of sample transactions are created for the admin user (salary, freelance, rent, food, transport, entertainment).

---

## API Reference

All API responses follow a consistent shape:

```json
{
  "success": true,
  "message": "Human readable message",
  "data": { ... },
  "meta": { "total": 50, "page": 1, "limit": 10, "totalPages": 5 }
}
```

Errors follow:

```json
{
  "success": false,
  "message": "What went wrong",
  "errors": [{ "field": "email", "message": "Must be a valid email" }]
}
```

---

### Authentication

#### POST `/api/auth/register`
Register a new user (defaults to `viewer` role).

**Body:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "secure123"
}
```

**Response 201:**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": { "user": { "id": "uuid", "name": "Jane Doe", "email": "...", "role": "viewer" } }
}
```

---

#### POST `/api/auth/login`
Login and receive a JWT token.

**Body:**
```json
{ "email": "admin@zorvyn.com", "password": "password123" }
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGci...",
    "user": { "id": "...", "name": "Alice Admin", "role": "admin" }
  }
}
```

---

#### GET `/api/auth/me`  🔒
Returns the authenticated user's profile.

**Headers:** `Authorization: Bearer <token>`

---

### Users  🔒 Admin Only

| Method | Endpoint         | Description                        |
|--------|------------------|------------------------------------|
| GET    | /api/users       | List users (page, limit, role, status, search) |
| GET    | /api/users/:id   | Get a single user                  |
| POST   | /api/users       | Create a new user with any role    |
| PATCH  | /api/users/:id   | Update name, role, or status       |
| DELETE | /api/users/:id   | Soft-deactivate a user             |

**Example — Create User:**
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"New Analyst","email":"new@example.com","password":"secure123","role":"analyst"}'
```

---

### Transactions  🔒

| Method | Endpoint               | Access  | Description                         |
|--------|------------------------|---------|-------------------------------------|
| GET    | /api/transactions      | All     | List with filters + pagination      |
| GET    | /api/transactions/:id  | All     | Fetch single transaction            |
| POST   | /api/transactions      | Admin   | Create a transaction                |
| PATCH  | /api/transactions/:id  | Admin   | Update a transaction                |
| DELETE | /api/transactions/:id  | Admin   | Soft-delete a transaction           |

**Query Params for GET /api/transactions:**

| Param      | Type   | Example            | Description                    |
|------------|--------|--------------------|--------------------------------|
| page       | int    | 1                  | Page number (default: 1)       |
| limit      | int    | 10                 | Items per page (max: 100)      |
| type       | string | income / expense   | Filter by transaction type     |
| category   | string | salary / food      | Filter by category             |
| startDate  | date   | 2024-01-01         | Date range start (YYYY-MM-DD)  |
| endDate    | date   | 2024-12-31         | Date range end                 |
| search     | string | rent               | Search in notes field          |

**Example — Create Transaction:**
```bash
curl -X POST http://localhost:3000/api/transactions \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 85000,
    "type": "income",
    "category": "salary",
    "date": "2024-06-15",
    "notes": "June salary"
  }'
```

**Valid Types:** `income`, `expense`

**Valid Categories:**
- Income: `salary`, `freelance`, `investment`, `rental`, `bonus`, `other_income`
- Expense: `housing`, `food`, `transport`, `healthcare`, `education`, `entertainment`, `utilities`, `shopping`, `insurance`, `other_expense`

---

### Dashboard  🔒

| Method | Endpoint                          | Access           | Description                         |
|--------|-----------------------------------|------------------|-------------------------------------|
| GET    | /api/dashboard/summary            | All roles        | Total income, expenses, net balance |
| GET    | /api/dashboard/category-breakdown | All roles        | Per-category totals                 |
| GET    | /api/dashboard/recent             | All roles        | Latest N transactions               |
| GET    | /api/dashboard/trends             | Admin + Analyst  | Monthly/weekly time-series data     |
| GET    | /api/dashboard/insights           | Admin + Analyst  | Savings rate (current + 6-month)    |

**GET /api/dashboard/summary — Response:**
```json
{
  "data": {
    "totalIncome": 485000,
    "totalExpenses": 213600,
    "netBalance": 271400,
    "transactionCount": { "income": 12, "expense": 24, "total": 36 }
  }
}
```

**GET /api/dashboard/trends?period=monthly&months=6 — Response:**
```json
{
  "data": [
    { "period": "2024-01", "income": 97000, "expense": 35700, "net": 61300, "count": 6 },
    { "period": "2024-02", "income": 97000, "expense": 35700, "net": 61300, "count": 6 }
  ]
}
```

**GET /api/dashboard/insights — Response:**
```json
{
  "data": {
    "currentMonth": { "income": 97000, "expense": 35700, "net": 61300, "savingsRate": 63.20 },
    "rollingsixMonths": { "income": 582000, "expense": 214200, "net": 367800, "savingsRate": 63.20 }
  }
}
```

---

## Role & Permission Model

```
ROLES          PERMISSIONS
─────────────────────────────────────────────────
admin        → user:create, user:read, user:update,
               user:delete, user:manage_roles,
               transaction:create, transaction:read,
               transaction:update, transaction:delete,
               dashboard:read, dashboard:insights

analyst      → transaction:read,
               dashboard:read, dashboard:insights

viewer       → transaction:read,
               dashboard:read
```

Access control is enforced via the `authorize(...permissions)` middleware.  
Each route declares the required permission(s) explicitly — there is no implicit inheritance.

---

## Data Model

### Users Table

| Column      | Type    | Notes                              |
|-------------|---------|-------------------------------------|
| id          | UUID    | Primary key                        |
| name        | STRING  | 2–100 chars                        |
| email       | STRING  | Unique, validated                  |
| password    | STRING  | bcrypt hashed (cost factor 12)     |
| role        | ENUM    | admin / analyst / viewer           |
| status      | ENUM    | active / inactive                  |
| lastLoginAt | DATE    | Updated on successful login        |
| createdAt   | DATE    | Auto-managed                       |
| updatedAt   | DATE    | Auto-managed                       |

### Transactions Table

| Column    | Type     | Notes                                         |
|-----------|----------|-----------------------------------------------|
| id        | UUID     | Primary key                                   |
| amount    | DECIMAL  | 15,2 precision. Must be > 0                   |
| type      | ENUM     | income / expense                              |
| category  | ENUM     | See valid categories above                    |
| date      | DATEONLY | YYYY-MM-DD                                    |
| notes     | TEXT     | Optional, max 500 chars                       |
| isDeleted | BOOLEAN  | Soft-delete flag (default false)              |
| userId    | UUID     | Foreign key → users.id                        |
| createdAt | DATE     | Auto-managed                                  |
| updatedAt | DATE     | Auto-managed                                  |

Indexes on: `userId`, `date`, `type`, `category`, `isDeleted`

---

## Design Decisions & Assumptions

### 1. SQLite for simplicity, Sequelize for portability
SQLite was chosen because it requires zero infrastructure setup and is ideal for local development and assessment purposes. Since the ORM is Sequelize, switching to PostgreSQL or MySQL for production requires only a one-line dialect change in `.env`.

### 2. Soft deletes over hard deletes
Both users and transactions use soft deletion. Users become `inactive`, transactions get `isDeleted = true`. This preserves financial audit trails — a hard delete of a transaction would corrupt historical summaries.

### 3. Flat permission map over hierarchical roles
Rather than implicit role inheritance (e.g., "analyst inherits viewer permissions"), each role has an explicit permission list in `constants.js`. This makes it immediately clear what each role can do without tracing inheritance chains.

### 4. Password never returned from API
The User model's `defaultScope` excludes the `password` field. The `withPassword` scope is used only internally for login verification.

### 5. Admin cannot self-deactivate or self-demote
Enforced in `userService.js` to prevent accidental lockouts. At least one admin should always exist.

### 6. Open registration defaults to `viewer`
`POST /api/auth/register` is open and always creates a `viewer`. Elevated roles must be assigned by an admin via `POST /api/users` or `PATCH /api/users/:id`.

### 7. Pagination defaults
Default page size is 10, max is 100. This prevents unbounded queries against large datasets.

### 8. Dashboard trends use SQLite `strftime`
The trend aggregation uses SQLite's `strftime` for date grouping. If migrating to PostgreSQL, replace with `to_char(date, 'YYYY-MM')`.

---

## Testing

Tests use **Jest** and **Supertest** with an **in-memory SQLite database** so no setup is needed.

```bash
# Run all tests
npm test

# Run with coverage report
npm run test:coverage
```

Test files:

| File                     | What it covers                                         |
|--------------------------|--------------------------------------------------------|
| `tests/auth.test.js`     | Register, login, /me, error cases                      |
| `tests/transactions.test.js` | CRUD, filtering, pagination, role enforcement      |
| `tests/dashboard.test.js`| Summary, category breakdown, trends, insights, RBAC   |

---

## Optional Enhancements Included

- ✅ JWT authentication
- ✅ Pagination for all list endpoints
- ✅ Search support (notes field)
- ✅ Soft delete for both users and transactions
- ✅ Rate limiting (express-rate-limit)
- ✅ Integration tests (Jest + Supertest)
- ✅ Structured logging (Winston)
- ✅ Health check endpoint (`GET /health`)
- ✅ Graceful shutdown (SIGTERM / SIGINT)
- ✅ DB seeder with realistic 6-month data
