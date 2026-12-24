# Savora

**Every offer. One place.**

Savora is a personal coupon and savings management platform built with the MERN stack. It is designed to help users store, track, and manage discount offers across platforms in one organized, private vault.

> **Current Scope:** Savora currently implements the Express + MongoDB REST API backend (`backend/`) and defines the approved frontend typography specification ([`TYPOGRAPHY.md`](./TYPOGRAPHY.md)). The React frontend client has not yet been initialized.

---

## Table of Contents

- [Implemented Features](#implemented-features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Local Installation & Setup](#local-installation--setup)
- [Environment Variables](#environment-variables)
- [API Endpoint Reference](#api-endpoint-reference)
- [Current Development Status](#current-development-status)
- [Future Roadmap](#future-roadmap)

---

## Implemented Features

- **User Registration & Login (JWT Authentication):** Account registration and credential-based login issuing signed JSON Web Tokens (`JWT`) with configurable expiration.
- **Password Hashing with `bcrypt`:** Passwords are automatically salted and hashed (`12` salt rounds) via a Mongoose pre-save hook, excluded from default database queries (`select: false`), and validated against bcrypt's 72-byte UTF-8 ceiling.
- **Protected API Routes:** Custom `protect` middleware validates `Authorization: Bearer <token>` headers, verifies token signatures, confirms the referenced user still exists, and attaches `req.user` (without the password hash) to downstream handlers.
- **User-Specific Coupon Storage:** Every `Coupon` document requires an indexed `userId` referencing `User`. All read, update, and delete queries are scoped to the authenticated user.
- **Coupon CRUD Operations:** Full creation, retrieval (collection and single item), partial updates (`PATCH` restricted to an explicit allowlist of editable fields), and deletion of personal coupons.
- **Input Validation & Error Handling:** Multi-layered validation across controllers and Mongoose schemas (email format and uniqueness, discount type enums, percentage bounds `<= 100`, finite numeric checks, ObjectId format checks, and boolean/date guards), paired with structured JSON validation errors (`400`), endpoint- and middleware-level error responses (`401`/`404`/`409`/`500`), malformed-JSON handling (`400`), unmatched-route handling (`404`), and a fallback global error handler (`500`).
- **MongoDB Persistence:** Connection lifecycle managed via Mongoose before starting the HTTP server, with automatic `createdAt` and `updatedAt` timestamps on all `User` and `Coupon` records.

---

## Tech Stack

### Implemented (Backend)

Declared dependency version ranges below are taken from `backend/package.json` (`dependencies` and `devDependencies`).

| Layer | Technology | Declared Range (`backend/package.json`) & Notes |
| :--- | :--- | :--- |
| **Runtime** | Node.js | CommonJS (`>= 20.19.0` per engine constraints in `backend/package-lock.json`) |
| **Framework** | Express (`express`) | `^5.3.0` (declared dependency range) |
| **Database & ODM** | MongoDB + Mongoose (`mongoose`) | `^9.13.1` (declared dependency range) |
| **Authentication** | `jsonwebtoken` | `^9.0.3` (declared dependency range; Bearer JWT) |
| **Password Hashing** | `bcrypt` | `^6.0.0` (declared dependency range; 12 salt rounds) |
| **Middleware & Config** | `cors`, `dotenv` | `^2.8.6`, `^18.0.10` (declared dependency ranges) |
| **Dev Server** | `nodemon` | `^3.1.14` (declared `devDependencies` range) |

### Design Specification & Planned Stack

| Layer | Technology | Status |
| :--- | :--- | :--- |
| **Typography System** | `DM Serif Display` & `DM Sans` | Approved in [`TYPOGRAPHY.md`](./TYPOGRAPHY.md) |
| **Frontend Client** | React (MERN stack) | Planned (not yet initialized) |

---

## Project Structure

```text
Savora/
|-- .gitignore                         # Root ignore rules (node_modules, .env*, build artifacts)
|-- README.md                          # Project documentation
|-- TYPOGRAPHY.md                      # Approved frontend typography guidelines
\-- backend/                           # Express + MongoDB REST API
    |-- .gitignore                     # Backend ignore rules (node_modules, .env)
    |-- package.json                   # Dependencies and npm scripts
    |-- package-lock.json              # Locked dependency tree
    |-- server.js                      # Entry point: loads .env, connects DB, starts server
    \-- src/
        |-- app.js                     # Express app, middleware, routes, 404 & error handlers
        |-- config/
        |   \-- db.js                  # MongoDB connection helper via Mongoose
        |-- controllers/
        |   |-- auth.controller.js     # Registration and login request handlers
        |   \-- coupon.controller.js   # User-scoped coupon CRUD handlers
        |-- middlewares/
        |   \-- auth.middleware.js     # Bearer JWT verification (`protect`)
        |-- models/
        |   |-- user.model.js          # User schema, validation, and bcrypt pre-save hook
        |   \-- coupon.model.js        # Coupon schema and field-level validation rules
        \-- routers/
            |-- auth.routes.js         # `/api/auth` endpoints
            \-- coupon.routes.js       # `/api/coupons` protected endpoints
```

---

## Prerequisites

- **Node.js** `>= 20.19.0` (required by the current dependency tree in `backend/package-lock.json`)
- **npm** (bundled with Node.js)
- **MongoDB** (either a [MongoDB Atlas](https://www.mongodb.com/atlas) cluster or a running local MongoDB server)

---

## Local Installation & Setup

1. **Clone repository**
   ```bash
   git clone https://github.com/anwe-sha-hub/Savora.git
   cd Savora/backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure `.env`**
   Create `backend/.env` with all four environment variables (replace the `<...>` placeholders with your values; `PORT` and `JWT_EXPIRES_IN` default to `5000` and `7d` if omitted):
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/<database>?retryWrites=true&w=majority
   JWT_SECRET=<your-jwt-secret>
   JWT_EXPIRES_IN=7d
   ```

4. **Start server**
   Run the development server (auto-reloads via `nodemon`) or the standard server:
   ```bash
   # Development mode
   npm run dev

   # Standard / production mode
   npm start
   ```

5. **Verify server**
   Send a `GET` request to `http://localhost:5000/` (or your configured `PORT`). You should receive `200 OK` with `{ "message": "Welcome to CouponVault API!" }` (pending branding cleanup from the earlier working name).

> **Note on `npm test`:** No automated test runner is configured yet; `npm test` in `backend/package.json` is currently a placeholder script that exits with `"Error: no test specified"`.

---

## Environment Variables

Store all variables in `backend/.env` (never commit `.env` files to version control).

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `PORT` | No | `5000` | Port on which the Express HTTP server listens. |
| `MONGO_URI` | **Yes** | - | MongoDB connection URI. Server startup aborts if missing or unreachable. |
| `JWT_SECRET` | **Yes** | - | Secret key used to sign and verify JWT tokens. |
| `JWT_EXPIRES_IN` | No | `7d` | Expiration window passed to `jsonwebtoken` (e.g., `7d`, `24h`). |

---

## API Endpoint Reference

**Base URL:** `http://localhost:5000` (or `http://localhost:<PORT>`)

All requests and responses use `application/json`. Protected endpoints require the following HTTP header:

```http
Authorization: Bearer <token>
```

### Root

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Basic API health / welcome check. |

<details>
<summary>Response example (<code>200 OK</code>)</summary>

```json
{
  "message": "Welcome to CouponVault API!"
}
```

*(Note: Pending branding cleanup - the root API response in `backend/src/app.js` still uses the earlier internal working name `CouponVault`.)*

</details>

---

### Authentication (`/api/auth`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user account. |
| `POST` | `/api/auth/login` | Public | Authenticate credentials and receive a JWT. |
| `GET` | `/api/auth/me` | Protected | Return the currently authenticated user profile. |

> **Note:** `GET /api/auth/me` is defined in `backend/src/routers/auth.routes.js` as a verification route for the `protect` middleware.

#### `POST /api/auth/register`

- **Request Body:**
  - `name` (`string`, required): `2-80` characters (trimmed).
  - `email` (`string`, required): Valid email address (trimmed, lowercased, unique).
  - `password` (`string`, required): Minimum `8` characters, non-whitespace-only, maximum `72` UTF-8 bytes.
- **Responses:**
  - `201 Created`:
    ```json
    {
      "message": "User registered successfully.",
      "user": {
        "_id": "665f1a2b3c4d5e6f7a8b9c0d",
        "name": "Alex Morgan",
        "email": "alex@example.com"
      }
    }
    ```
  - `400 Bad Request` - Validation error (`{ "message": "...", "errors": ["..."] }`).
  - `409 Conflict` - `{ "message": "Email is already registered." }`.
  - `500 Internal Server Error` - `{ "message": "Failed to register user due to an internal server error." }`.

#### `POST /api/auth/login`

- **Request Body:**
  - `email` (`string`, required): Registered email address.
  - `password` (`string`, required): Account password (non-empty, max `72` UTF-8 bytes).
- **Responses:**
  - `200 OK`:
    ```json
    {
      "message": "Login successful.",
      "token": "<jwt_token>",
      "user": {
        "id": "665f1a2b3c4d5e6f7a8b9c0d",
        "name": "Alex Morgan",
        "email": "alex@example.com"
      }
    }
    ```
  - `400 Bad Request` - Validation error (`{ "message": "...", "errors": ["..."] }`).
  - `401 Unauthorized` - `{ "message": "Invalid email or password." }`.
  - `500 Internal Server Error` - `{ "message": "Failed to login due to an internal server error." }` (including when `JWT_SECRET` is unset).

#### `GET /api/auth/me`

- **Headers:** `Authorization: Bearer <token>`
- **Responses:**
  - `200 OK`:
    ```json
    {
      "user": {
        "id": "665f1a2b3c4d5e6f7a8b9c0d",
        "name": "Alex Morgan",
        "email": "alex@example.com"
      }
    }
    ```
  - `401 Unauthorized` - Missing/malformed token, invalid/expired token, or user no longer exists.
  - `500 Internal Server Error` - `{ "message": "Authentication configuration error." }` (if `JWT_SECRET` is unset) or `{ "message": "Failed to authenticate request due to an internal server error." }`.

---

### Coupons (`/api/coupons`)

All `/api/coupons` endpoints require a valid Bearer JWT and operate strictly on coupons owned by the authenticated user (`req.user._id`).

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/coupons` | Protected | Create a new coupon for the authenticated user. |
| `GET` | `/api/coupons` | Protected | List all coupons belonging to the authenticated user. |
| `GET` | `/api/coupons/:id` | Protected | Retrieve a specific coupon by ID. |
| `PATCH` | `/api/coupons/:id` | Protected | Partially update an existing coupon by ID. |
| `DELETE` | `/api/coupons/:id` | Protected | Delete a coupon by ID. |

#### Coupon Schema Fields

| Field | Type | Required | Constraints & Defaults |
| :--- | :--- | :--- | :--- |
| `title` | `string` | **Yes** | Trimmed, `2-120` characters. |
| `code` | `string` | No | Trimmed, automatically uppercased, max `50` characters. |
| `platform` | `string` | **Yes** | Trimmed, `2-60` characters (e.g., store or service name). |
| `discountType` | `string` | **Yes** | Lowercased enum: `"percentage"` or `"flat"`. |
| `discountValue` | `number` | **Yes** | Finite number `> 0` (`>= 0.01`); must be `<= 100` when `discountType` is `"percentage"`. |
| `expiryDate` | `Date` / ISO string | **Yes** | Valid date value (booleans rejected). |
| `minOrderValue` | `number` | No | Finite number `>= 0`. Defaults to `0`. |
| `maxDiscount` | `number` | No | Finite number `>= 0`. |
| `isUsed` | `boolean` | No | Defaults to `false`. |
| `userId` | `ObjectId` | Auto | Assigned automatically from `req.user._id` on creation. |
| `createdAt` / `updatedAt` | `Date` | Auto | Managed automatically by Mongoose timestamps. |

#### `POST /api/coupons`

- **Request Example:**
  ```json
  {
    "title": "20% Off Food Orders",
    "code": "SAVE20",
    "platform": "Swiggy",
    "discountType": "percentage",
    "discountValue": 20,
    "expiryDate": "2027-01-31T23:59:59.000Z",
    "minOrderValue": 299,
    "maxDiscount": 150
  }
  ```
- **Responses:**
  - `201 Created` - `{ "message": "Coupon created successfully.", "coupon": { ... } }`
  - `400 Bad Request` - Validation error (`{ "message": "...", "errors": ["..."] }`).
  - `401 Unauthorized` - Missing/malformed token, invalid/expired token, or user no longer exists.
  - `500 Internal Server Error` - Middleware error (`"Authentication configuration error."` / `"Failed to authenticate request due to an internal server error."`) or `{ "message": "Failed to create coupon due to an internal server error." }`.

#### `GET /api/coupons`

- **Responses:**
  - `200 OK` - `{ "count": 1, "coupons": [ ... ] }`
  - `401 Unauthorized` - Missing/malformed token, invalid/expired token, or user no longer exists.
  - `500 Internal Server Error` - Middleware error or `{ "message": "Failed to fetch coupons due to an internal server error." }`.

#### `GET /api/coupons/:id`

- **Responses:**
  - `200 OK` - `{ "coupon": { ... } }`
  - `400 Bad Request` - `{ "message": "Invalid coupon ID format.", "errors": ["Invalid coupon ID format."] }`
  - `401 Unauthorized` - Missing/malformed token, invalid/expired token, or user no longer exists.
  - `404 Not Found` - `{ "message": "Coupon not found." }` (returned when no matching coupon exists for the authenticated user).
  - `500 Internal Server Error` - Middleware error or `{ "message": "Failed to fetch coupon due to an internal server error." }`.

#### `PATCH /api/coupons/:id`

- **Editable Fields Allowlist:** `title`, `code`, `platform`, `discountType`, `discountValue`, `expiryDate`, `minOrderValue`, `maxDiscount`, `isUsed`. Unrecognized fields (such as `userId` or `_id`) are ignored; requests without any valid editable fields return `400`.
- **Responses:**
  - `200 OK` - `{ "message": "Coupon updated successfully.", "coupon": { ... } }`
  - `400 Bad Request` - Invalid ID format, no editable fields provided, or schema/cast validation failure (`{ "message": "...", "errors": ["..."] }`).
  - `401 Unauthorized` - Missing/malformed token, invalid/expired token, or user no longer exists.
  - `404 Not Found` - `{ "message": "Coupon not found." }` (returned when no matching coupon exists for the authenticated user).
  - `500 Internal Server Error` - Middleware error or `{ "message": "Failed to update coupon due to an internal server error." }`.

#### `DELETE /api/coupons/:id`

- **Responses:**
  - `200 OK` - `{ "message": "Coupon deleted successfully.", "coupon": { ... } }`
  - `400 Bad Request` - `{ "message": "Invalid coupon ID format.", "errors": ["Invalid coupon ID format."] }`
  - `401 Unauthorized` - Missing/malformed token, invalid/expired token, or user no longer exists.
  - `404 Not Found` - `{ "message": "Coupon not found." }` (returned when no matching coupon exists for the authenticated user).
  - `500 Internal Server Error` - Middleware error or `{ "message": "Failed to delete coupon due to an internal server error." }`.

---

### Standard Error Handling

- **Validation & Cast Errors (`400 Bad Request`):**
  ```json
  {
    "message": "Discount type must be either 'percentage' or 'flat'.",
    "errors": [
      "Discount type must be either 'percentage' or 'flat'."
    ]
  }
  ```
  - Returned by controller validation checks and Mongoose `ValidationError` / `CastError` handling.
  - When `errors` contains a single entry, `message` is set to that error string; when multiple validation errors occur, `message` defaults to `"Validation failed."` with every message listed in `errors`.
  - Invalid coupon `:id` params and Mongoose `CastError` exceptions map to `"Invalid coupon ID format."` or `"Invalid value for <field>."`.
- **Malformed JSON (`400 Bad Request`):** Caught by the global error handler in `backend/src/app.js` when `err.type === "entity.parse.failed"`, returning `{ "message": "Invalid JSON payload." }` (without an `errors` array).
- **Authentication Errors (`401 Unauthorized`):**
  - `protect` middleware returns `{ "message": "Authorization token missing or malformed." }`, `{ "message": "Invalid or expired token." }`, or `{ "message": "User no longer exists." }`.
  - `POST /api/auth/login` returns `{ "message": "Invalid email or password." }`.
- **Not Found (`404 Not Found`):**
  - Unmatched routes reach the fallback 404 handler in `backend/src/app.js` and return `{ "message": "Route not found." }`.
  - Non-existent or non-owned coupon IDs on `GET`, `PATCH`, and `DELETE` `/api/coupons/:id` return `{ "message": "Coupon not found." }`.
- **Conflict (`409 Conflict`):** `POST /api/auth/register` returns `{ "message": "Email is already registered." }` (on pre-check or MongoDB `11000` unique-index errors).
- **Internal Server Errors (`500 Internal Server Error`):**
  - All route controllers and `protect` catch errors in local `try/catch` blocks and return context-specific messages (e.g., `"Authentication configuration error."` when `JWT_SECRET` is missing in `protect`, `"Failed to authenticate request due to an internal server error."`, `"Failed to register user due to an internal server error."`, `"Failed to login due to an internal server error."`, or `"Failed to <create|fetch|update|delete> coupon(s) due to an internal server error."`).
  - The global error handler in `backend/src/app.js` catches any unhandled errors outside local `try/catch` blocks and returns `{ "message": "Internal server error." }`.

---

## Current Development Status

| Area | Status | Notes |
| :--- | :--- | :--- |
| **Backend API (`backend/`)** | **Implemented** | Express 5 REST API with MongoDB persistence, bcrypt + JWT auth, `protect` middleware, and user-scoped coupon CRUD. |
| **Typography & UI Spec (`TYPOGRAPHY.md`)** | **Documented** | Editorial type scale (`DM Serif Display` + `DM Sans`) and accessibility guidelines finalized. |
| **Frontend Client** | **Not Started** | Frontend application directory and React UI have not yet been initialized. |
| **Automated Tests** | **Not Configured** | No unit or integration test suite is configured yet (`npm test` is a placeholder). |
| **Internal Naming Cleanup** | **Pending** | Minor log/welcome strings (`server.js`, `src/app.js`) and `TYPOGRAPHY.md` still reference the earlier working name `CouponVault`. |

---

## Future Roadmap

The items below are **planned** for future releases and are **not** currently implemented in the repository:

- **Frontend Web Application**
  - Initialize the React frontend client and apply the typography system defined in [`TYPOGRAPHY.md`](./TYPOGRAPHY.md).
  - Build authentication views (registration, login, session persistence) and a personal coupon dashboard.
- **Discovery, Filtering & Organization**
  - Add query filtering, search, sorting, and pagination on `GET /api/coupons` (by platform, expiry status, discount type, and `isUsed`).
  - Support categories, tags, or merchant grouping.
- **Expiry Alerts & Savings Analytics**
  - Surface expiring-soon indicators and optional reminder notifications.
  - Track redeemed savings over time and summarize active vs. used offers.
- **Security, Quality & Developer Experience**
  - Add automated unit and API integration tests.
  - Add an environment template file (none is currently present in the repository), request rate limiting, and production security headers.
  - Align remaining internal `CouponVault` string references to `Savora`.
