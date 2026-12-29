<div align="center">

![Savora Banner](assets/banner.svg)

<br/>

[![React](https://img.shields.io/badge/React-19-10a37f?style=for-the-badge&logo=react&logoColor=white)](client/package.json)
[![Node.js](https://img.shields.io/badge/Express-5-3b82f6?style=for-the-badge&logo=express&logoColor=white)](backend/package.json)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-ef4444?style=for-the-badge&logo=mongodb&logoColor=white)](#-run-locally)
[![GitHub](https://img.shields.io/badge/Code-GitHub-18181b?style=for-the-badge&logo=github)](https://github.com/anwe-sha-hub/Savora)

<p><strong>A personal savings vault to save, organise and track the offers scattered across your apps.</strong></p>

</div>

---

## ⚙️ How the Code Works

```mermaid
flowchart LR
    U["👤 User"] --> C["💻 React client"] -->|"/api"| A["⚙️ Express API"] --> J["🔐 JWT check"] --> D[("🍃 MongoDB")]
```

1. **Sign in (`/api/auth`)**: You register or log in and receive a JWT.
2. **Requests (`client/src/lib/`)**: The API client talks to the backend, with the token sent on protected requests.
3. **Protection (`backend/src/middlewares/`)**: The token is verified before coupon routes run.
4. **Data (`backend/src/controllers/` + `models/`)**: Input is validated, and coupons are queried only for your user ID.

---

## 🚀 Features

| Feature | What it does |
| :--- | :--- |
| **🔐 Personal Vault** | JWT sign-in, with each user's coupons kept separate. |
| **🎟️ Coupon Management** | Add, view, edit and delete coupons with code, discount, expiry and more. |
| **⌛ Expiry & Usage** | Track active, expired and used offers. |
| **🔎 Search & Filter** | Find offers by category and status. |
| **🇮🇳 India-aware** | INR formatting and India time-zone dates. |
| **🌗 Dark & Light** | Dark-first, responsive, ticket-inspired design. |

---

## 🔒 Privacy & Security

- **Token-based access**: Coupon routes require a valid JWT Bearer token.
- **Per-user data**: Coupon queries are scoped to the signed-in user.
- **Password hashing**: Uses `bcrypt`.
- **Secrets in `.env`**: Keep your `.env` file out of Git.

---

## 💻 Run Locally

### Prerequisites
- Node.js 20.19.0 or later
- npm
- MongoDB Atlas cluster or local MongoDB

### 1. Clone
```bash
git clone https://github.com/anwe-sha-hub/Savora.git
cd Savora
```

### 2. Backend
```bash
cd backend
npm install
```

Create `backend/.env`:
```env
PORT=5000
MONGO_URI=<your-mongodb-connection-string>
JWT_SECRET=<your-jwt-secret>
JWT_EXPIRES_IN=7d
```

```bash
npm run dev
```

### 3. Frontend
In a second terminal, from the project root:
```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` requests to `http://localhost:5000`.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| Frontend | React 19, TypeScript, Vite |
| Styling & UI | Tailwind CSS v4, Radix UI, Lucide |
| Routing & Forms | React Router, React Hook Form, Zod |
| HTTP & State | Axios, React Context |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens, bcrypt |
| Tooling | Oxlint, Prettier, npm |

---

## 📁 Project Structure

```text
Savora/
├── backend/
│   ├── src/
│   │   ├── config/          # MongoDB connection
│   │   ├── controllers/     # Auth and coupon handlers
│   │   ├── middlewares/     # JWT protection
│   │   ├── models/          # User and coupon schemas
│   │   ├── routers/         # Auth and coupon routes
│   │   └── app.js           # Express app and error handling
│   ├── server.js
│   └── package.json
├── client/
│   ├── src/
│   │   ├── components/      # UI and coupon components
│   │   ├── context/         # Auth and theme state
│   │   ├── lib/             # API client
│   │   ├── pages/           # Landing, auth and vault pages
│   │   ├── types/           # TypeScript types
│   │   └── utils/           # Formatting helpers
│   └── package.json
├── assets/
│   └── banner.svg       # Animated banner
├── TYPOGRAPHY.md
└── README.md
```

---

<details>
<summary>🔌 API Reference</summary>

| Method | Endpoint | Purpose | Auth |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/auth/register` | Create an account | ❌ |
| `POST` | `/api/auth/login` | Sign in and receive a JWT | ❌ |
| `GET` | `/api/auth/me` | Get the current user | ✅ |
| `POST` | `/api/coupons` | Create a coupon | ✅ |
| `GET` | `/api/coupons` | List your coupons | ✅ |
| `GET` | `/api/coupons/:id` | Get one coupon | ✅ |
| `PATCH` | `/api/coupons/:id` | Update a coupon | ✅ |
| `DELETE` | `/api/coupons/:id` | Delete a coupon | ✅ |

Protected routes need the header `Authorization: Bearer <token>`.

</details>

---

## 🧭 Roadmap

Planned ideas, not yet shipped:

- [ ] Faster offer capture
- [ ] Screenshot and text-based offer entry
- [ ] Unified inbox for incoming offers
- [ ] Smarter expiry reminders
- [ ] Clearer view of actual savings

---

<div align="center">

Made with care by [Anwesha Jha](https://github.com/anwe-sha-hub)

</div>
