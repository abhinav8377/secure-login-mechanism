# 🔐 Secure Login System

A simple, well-structured secure authentication system built to demonstrate core
web security practices. It implements **password hashing**, **rate limiting**,
**account lockout**, and **secure sessions** on top of a clean **MVC** backend and
a **React** single-page frontend.

The whole codebase uses **ES modules** (`"type": "module"` in both
`backend/package.json` and `frontend/package.json`).

---

## 🧱 Tech Stack

| Layer      | Technology                                          |
| ---------- | --------------------------------------------------- |
| Frontend   | React 18 + Vite, React Router, Axios (ESM)          |
| Backend    | Node.js, Express (MVC architecture, ESM)            |
| Database   | MongoDB (via Mongoose)                              |
| Sessions   | express-session + connect-mongo (MongoDB)           |
| Security   | bcryptjs, express-rate-limit, custom account lockout|
| Tests      | Jest + Supertest + mongodb-memory-server (ESM)      |

---

## 📐 Architecture (MVC)

```
backend/
├── server.js                 # Entry point: load env, connect DB, start server
├── package.json              # "type": "module", jest (ESM) config
└── src/
    ├── app.js                # Express app factory (middleware + routes)
    ├── config/               # env.js (settings), db.js (mongoose connect)
    ├── models/               # User.js (schema + bcrypt hashing & compare + lockout)
    ├── controllers/          # authController.js (request handling)
    ├── routes/               # authRoutes.js, protectedRoutes.js
    └── middleware/           # rateLimiter, lockout, sessionMiddleware, authMiddleware
tests/                        # Jest + Supertest API tests (auth.test.js)
```

Separation of concerns:
- **Model** — data shape + domain rules (bcrypt hashing/compare, lockout counters).
- **Controller** — HTTP request/response handling only.
- **Middleware** — cross-cutting security (rate limit, lockout, sessions, auth guard).
- **Routes** — declarative endpoint wiring.

> Password hashing/comparison lives entirely in `User.js`, so the old
> `services/passwordService.js` was removed to avoid duplication.

---

## 🛡️ Security Features (with where they live)

1. **Password Hashing (bcrypt)**
   - `src/models/User.js`
   - Passwords hashed with bcrypt (cost factor 12) via `user.setPassword()`.
     Plaintext is never stored; verification uses `user.comparePassword()`.

2. **Rate Limiting**
   - `src/middleware/rateLimiter.js`
   - A global limiter (100 req / 15 min) and a stricter login limiter (10 / 15 min)
     slow down brute-force and abuse.

3. **Account Lockout**
   - `src/middleware/lockout.js` + `src/models/User.js`
   - After **5** failed attempts, the account is locked for **15 minutes**
     (`failedLoginAttempts` + `lockUntil` stored on the user).

4. **Secure Sessions**
   - `src/middleware/sessionMiddleware.js` + `src/controllers/authController.js`
   - Sessions stored in MongoDB (survive restarts, server-side invalidation).
   - Cookies are `httpOnly`, `sameSite: strict`, `secure` in production.
   - Session ID is **regenerated on login** to prevent session-fixation.

> Login responses use a generic `Invalid email or password.` message to avoid
> revealing whether an email exists.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A running MongoDB instance (local or Docker)

### 1. Start MongoDB (one option)
```bash
docker compose up -d mongo
```
…or run a local `mongod`. The connection string is set in `backend/.env`
(copy `backend/.env.example` if needed).

### 2. Backend
```bash
cd backend
npm install
npm start          # http://localhost:3001
```
> Tests run as ESM via `node --experimental-vm-modules` with Babel
> (`babel-jest` + `@babel/preset-env`), configured in `backend/package.json`.

### 3. Frontend
```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```
The Vite dev server proxies `/api` to the backend on port 3001, and sends
cookies with `withCredentials`.

---

## 🔌 API Reference

| Method | Endpoint                   | Auth | Description                              |
| ------ | -------------------------- | ---- | ---------------------------------------- |
| POST   | `/api/auth/register`       | ❌   | Create account (bcrypt-hashed password)  |
| POST   | `/api/auth/login`          | ❌   | Authenticate, set secure session         |
| POST   | `/api/auth/logout`         | ❌   | Destroy session + clear cookie           |
| GET    | `/api/protected/dashboard` | ✅   | Protected resource; returns logged-in email |

> The `/dashboard` route is guarded by `requireAuth` and is also used by the
> frontend to verify the session on page load.

---

## ✅ Test Results

Backend tests use **Jest + Supertest** against an **in-memory MongoDB**
(`mongodb-memory-server`), so no external database is required to run them.

```bash
cd backend
npm test
```

```
 PASS  tests/auth.test.js
   √ registers a new user with a hashed password (599 ms)
   √ rejects duplicate registration (429 ms)
   √ rejects weak password (< 8 chars) (8 ms)
   √ logs in with valid credentials and creates a session (897 ms)
   √ rejects login with wrong password (885 ms)
   √ locks the account after max failed attempts (2423 ms)
   √ protected route requires authentication (7 ms)
   √ protected route works after login (802 ms)

 Test Suites: 1 passed, 1 total
 Tests:       8 passed, 8 total
```

Tests cover: hash verification, duplicate/weak input handling, successful login
session creation, wrong-password rejection, **account lockout after 5 failures**,
and **session-protected routes**.

---

## 🎬 Project Demonstration (walkthrough)

1. **Register** at `/register` — creates a user; the DB stores only a bcrypt hash.
2. **Login** at `/login` — on success a secure `httpOnly` session cookie is set
   and you are redirected to the Dashboard.
3. **Logged-in page** (`/dashboard`) shows **"You are logged in as `email`."**
   with a **Log out** button below it.
4. **Protected route** — visiting `/dashboard` without a session redirects to
   `/login` (client `ProtectedRoute` + server `requireAuth` guard).
5. **Rate limiting** — hammering login triggers `429 Too many requests`.
6. **Lockout** — 5 wrong passwords lock the account (`423 Locked`) for 15 min.
7. **Logout** — destroys the server-side session and clears the cookie.

> UI theme: white background with a dark-blue accent. The auth form is rendered
> wider/larger for readability.
>
> Tip: use the browser DevTools → Application → Cookies to see the `sid` cookie
> marked `HttpOnly` and `SameSite=Strict`.

---

## 📁 Project Structure

```
Secure Login System/
├── backend/      # Express MVC API (ESM) + tests
├── frontend/     # React SPA (Vite, ESM)
├── docker-compose.yml
└── README.md
```

---

## ⚠️ Notes for Production
- Set a strong `SESSION_SECRET` and use `NODE_ENV=production` (enables `secure` cookies).
- Serve the frontend and API over HTTPS.
- Consider CSRF tokens for state-changing requests and email-based unlock flows.
- Tune `MAX_FAILED_ATTEMPTS`, `LOCK_DURATION_MS`, and rate-limit values per risk.
