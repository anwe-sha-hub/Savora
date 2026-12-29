<div align="center">

<h1>S A V O R A</h1>

<p><strong>Every offer. One place.</strong></p>

<p>A personal savings vault for the offers scattered across your apps. Save them, organise them, keep an eye on expiry, and track what you actually use.</p>

[About](#-whats-savora) • [Features](#-features) • [Architecture](#-architecture) • [Tech Stack](#-tech-stack) • [Run Locally](#-run-locally) • [API](#-api)

![React](https://img.shields.io/badge/React-19-152620?style=for-the-badge&logo=react&logoColor=F2E6D8)
![TypeScript](https://img.shields.io/badge/TypeScript-5-2E6F40?style=for-the-badge&logo=typescript&logoColor=F2E6D8)
![Vite](https://img.shields.io/badge/Vite-8-3A221D?style=for-the-badge&logo=vite&logoColor=F29B84)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-152620?style=for-the-badge&logo=tailwindcss&logoColor=F2E6D8)
![Node.js](https://img.shields.io/badge/Node.js-24-2E6F40?style=for-the-badge&logo=nodedotjs&logoColor=F2E6D8)
![Express](https://img.shields.io/badge/Express-5-152620?style=for-the-badge&logo=express&logoColor=F2E6D8)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-2E6F40?style=for-the-badge&logo=mongodb&logoColor=F2E6D8)

</div>

---

## 🪙 What's Savora?

Discounts and rewards get scattered across payment apps, shopping platforms, bank offers, emails, and messages. Savora brings those offers into one personal space.

Instead of searching through multiple apps to remember where an offer came from or when it expires, users can keep a structured record of their coupons and manage them from a single vault.

**The idea is simple:** saving an offer should take seconds; remembering to use it should not be the hard part.

---

## ✨ Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🔐 Personal Coupon Vault</h3>
      <p>Register and sign in with JWT-based authentication. Coupon records are associated with the signed-in user, keeping each vault separate.</p>
    </td>
    <td width="50%" valign="top">
      <h3>🎟️ Coupon Management</h3>
      <p>Add, view, edit, and delete coupons. Keep the code, platform, discount, category, minimum order value, maximum discount, and expiry date together.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>⌛ Expiry & Usage Tracking</h3>
      <p>Keep track of active, expired, and used offers. Mark a coupon used or make it active again. Copying a code does not automatically mark it as used.</p>
    </td>
    <td width="50%" valign="top">
      <h3>🔎 Find Offers Faster</h3>
      <p>Search and filter saved coupons by category and status instead of scrolling through an unstructured list.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🇮🇳 India-aware Details</h3>
      <p>Designed around familiar Indian services and platforms, with INR formatting and India time-zone date handling.</p>
    </td>
    <td width="50%" valign="top">
      <h3>🌗 A Considered Interface</h3>
      <p>A dark-first visual system with a light theme, editorial typography, responsive layouts, and a ticket-inspired interaction language.</p>
    </td>
  </tr>
</table>

---

## 🔄 How it works

```mermaid
flowchart LR
    A["Create an account"] --> B["Save an offer"]
    B --> C["Organise in your vault"]
    C --> D["Search and check expiry"]
    D --> E["Copy or mark as used"]
    E --> F["Keep savings organised"]
```

---

## 🧰 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite |
| **Styling & UI** | Tailwind CSS v4, Radix UI, Lucide |
| **Routing & Forms** | React Router, React Hook Form, Zod |
| **HTTP & State** | Axios, React Context |
| **Backend** | Node.js, Express 5 |
| **Database** | MongoDB, Mongoose |
| **Authentication** | JSON Web Tokens, bcrypt |
| **Development** | Oxlint, Prettier, npm |

---

## 🏗️ Architecture

```mermaid
flowchart TB
    U["User"] --> UI["React + TypeScript Client"]
    UI -->|HTTP /api requests| API["Express REST API"]
    API --> AUTH["JWT Authentication Middleware"]
    AUTH --> CTRL["Controllers and Validation"]
    CTRL --> DB[("MongoDB via Mongoose")]
```

The client communicates with the Express API through `/api` routes. Protected requests include a JWT Bearer token. Coupon queries are scoped to the authenticated user's ID.

---

## 📁 Project Structure

```text
Savora/
├── backend/
│   ├── src/
│   │   ├── config/          # MongoDB connection
│   │   ├── controllers/     # Auth and coupon request handlers
│   │   ├── middlewares/     # JWT protection
│   │   ├── models/          # User and coupon schemas
│   │   ├── routers/         # Auth and coupon routes
│   │   └── app.js           # Express app and error handling
│   ├── server.js
│   └── package.json
├── client/
│   ├── src/
│   │   ├── components/      # Reusable UI and coupon components
│   │   ├── context/         # Authentication and theme state
│   │   ├── lib/             # API client
│   │   ├── pages/           # Landing, auth and vault pages
│   │   ├── types/           # TypeScript types
│   │   └── utils/           # Formatting helpers
│   └── package.json
├── TYPOGRAPHY.md
└── README.md
```

---

## ⚡ Run Locally

### Prerequisites

- Node.js 20.19.0 or later
- npm
- MongoDB Atlas cluster or local MongoDB instance

### 1. Clone the repository

```bash
git clone https://github.com/anwe-sha-hub/Savora.git
cd Savora
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/`:

```env
PORT=5000
MONGO_URI=<your-mongodb-connection-string>
JWT_SECRET=<your-jwt-secret>
JWT_EXPIRES_IN=7d
```

Start the API:

```bash
npm run dev
```

### 3. Start the frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Vite starts the frontend locally (usually at `http://localhost:5173`). The development server is configured to proxy `/api` requests to the backend at `http://localhost:5000`.

---

## 🔌 API

All coupon routes are protected and require:

```http
Authorization: Bearer <token>
```

### Authentication — `/api/auth`

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Create an account |
| `POST` | `/api/auth/login` | Sign in and receive a JWT |
| `GET` | `/api/auth/me` | Get the current authenticated user |

### Coupons — `/api/coupons`

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `POST` | `/api/coupons` | Create a coupon |
| `GET` | `/api/coupons` | List the current user's coupons |
| `GET` | `/api/coupons/:id` | Get one coupon |
| `PATCH` | `/api/coupons/:id` | Update a coupon |
| `DELETE` | `/api/coupons/:id` | Delete a coupon |

---

## 🎨 Design Direction

Savora uses a dark-first palette built around deep forest green, warm cream, and a restrained coral accent. The typography pairs **DM Serif Display** for expressive headings with **DM Sans** for readable interface text.

See [`TYPOGRAPHY.md`](./TYPOGRAPHY.md) for the typography specification.

---

## 🧭 What's Next

The product direction includes faster offer capture, screenshot/text-based offer entry, a unified inbox for incoming offers, smarter expiry reminders, and a clearer view of actual savings. These are roadmap ideas, not claims about currently shipped functionality.

---

<div align="center">

**Savora — Every offer. One place.**

Made with care by [Anwesha Jha](https://github.com/anwe-sha-hub)

</div>
