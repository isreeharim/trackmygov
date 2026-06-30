# TrackMyGov

A production-ready full-stack platform to explore government information in a simple,
organized way. Navigate **Country → State → District → Local Body** and view elected
representatives, government departments, and public information.

Built with **React + Vite + Tailwind CSS** (client) and **Node.js + Express + MongoDB**
with **JWT authentication** (server).

---

## ✨ Features

- **User authentication** — register / login with JWT, persisted sessions
- **Hierarchical navigation** — drill down Country → State → District → Local Body
- **Representatives** — Presidents, Prime Ministers, Governors, Chief Ministers, MPs,
  MLAs, Mayors, Councillors, Panchayat members, etc., with full profile pages
- **Government department directory** at every level
- **Search** representatives by name, party, position or constituency (with filters)
- **Bookmarks / favorites** for logged-in users
- **Admin panel** — dashboard statistics + full CRUD for representatives, departments
  and locations (countries, states, districts, local bodies)
- Clean, modern, fully responsive UI
- Secure REST API — Helmet, CORS allowlist, rate limiting, input validation,
  centralized error handling, bcrypt password hashing, role-based authorization

---

## 📁 Project structure

```
trackmygov/
├── server/                 # Express REST API
│   ├── src/
│   │   ├── index.js        # entry point (connect DB + listen)
│   │   ├── app.js          # express app + middleware
│   │   ├── config/db.js    # MongoDB connection
│   │   ├── models/         # Mongoose schemas
│   │   ├── controllers/    # route handlers
│   │   ├── routes/         # express routers
│   │   ├── middleware/     # auth, validation, error handling
│   │   ├── utils/          # ApiError, asyncHandler, JWT helpers
│   │   └── seed/seed.js    # database seeder
│   └── .env.example
└── client/                 # React + Vite + Tailwind front-end
    ├── src/
    │   ├── api/            # axios client + resource wrappers
    │   ├── context/        # Auth & Bookmark contexts
    │   ├── components/     # reusable UI components
    │   ├── pages/          # route pages (+ pages/admin)
    │   └── utils/          # formatting helpers
    └── .env.example
```

---

## 🚀 Getting started

### Prerequisites
- Node.js 18+ (tested on v24)
- A **MongoDB Atlas** connection string (or a local MongoDB instance)

### 1. Backend

```bash
cd server
npm install
cp .env.example .env        # then edit .env
```

Edit `server/.env` and set your MongoDB Atlas URI and a strong JWT secret:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/trackmygov?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
SEED_ADMIN_NAME=Super Admin
SEED_ADMIN_EMAIL=admin@trackmygov.com
SEED_ADMIN_PASSWORD=Admin@12345
```

Seed sample data (admin user, India → Kerala → Ernakulam → Kochi, representatives,
departments), then start the API:

```bash
npm run seed
npm run dev          # http://localhost:5000  (or: npm start)
```

### 2. Frontend

```bash
cd client
npm install
cp .env.example .env   # VITE_API_URL defaults to http://localhost:5000/api
npm run dev            # http://localhost:5173
```

Open http://localhost:5173.

---

## 🔑 Default accounts (after seeding)

| Role  | Email                   | Password     |
|-------|-------------------------|--------------|
| Admin | admin@trackmygov.com    | Admin@12345  |
| User  | user@trackmygov.com     | User@12345   |

Log in as the admin to access the **Admin** tab in the navbar.

---

## 🔌 API reference (base path `/api`)

| Method | Endpoint                              | Access | Description |
|--------|---------------------------------------|--------|-------------|
| GET    | `/health`                             | Public | Health check |
| POST   | `/auth/register`                      | Public | Register |
| POST   | `/auth/login`                         | Public | Login |
| GET    | `/auth/me`                            | Auth   | Current user |
| GET    | `/countries`                          | Public | List countries |
| GET    | `/countries/:id/states`               | Public | States in a country |
| GET    | `/states/:id/districts`               | Public | Districts in a state |
| GET    | `/districts/:id/local-bodies`         | Public | Local bodies in a district |
| GET    | `/representatives?q=&level=&...`       | Public | Search/list (paginated) |
| GET    | `/representatives/:id`                 | Public | Representative profile |
| GET    | `/departments?q=&level=&...`           | Public | Search/list departments |
| GET    | `/bookmarks`                          | Auth   | User bookmarks |
| POST   | `/bookmarks`                          | Auth   | Add bookmark |
| DELETE | `/bookmarks/:representativeId`        | Auth   | Remove bookmark |
| GET    | `/admin/stats`                        | Admin  | Dashboard statistics |
| —      | `POST/PUT/DELETE` on the resources above | Admin | Full CRUD |

All resources (`countries`, `states`, `districts`, `local-bodies`, `representatives`,
`departments`) support admin **CRUD** via `POST /`, `PUT /:id`, `DELETE /:id`.

---

## 🧪 Verification

The backend ships with an end-to-end smoke test of the full API flow
(auth → role guards → location chain → search → bookmarks → admin stats → CRUD →
error handling), run against an in-memory MongoDB during development. The production
build of the client is verified with `npm run build`.

---

## 🛠️ Tech stack

**Frontend:** React 18, Vite 5, React Router 6, Tailwind CSS 3, Axios
**Backend:** Node.js, Express 4, Mongoose 8, JWT, bcryptjs, Helmet, express-validator,
express-rate-limit, morgan

---

## 📄 License

MIT
