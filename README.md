# Estudy — Smart Adaptive Quiz & Competitive Learning Platform

> A full-stack web application that combines **AI-style adaptive difficulty**,
> **real-time multiplayer competition**, **personalized analytics**, and a
> **secure admin control panel** into one cohesive learning platform.
>
> Final Year Project · GC University Faisalabad.

---

## Overview

Estudy is a learning platform where every quiz is dynamically tailored to
the learner. As you answer, the engine tracks your accuracy, streak, and answer
speed and chooses the next question's difficulty in real time — so the quiz
always feels challenging without being discouraging. Beyond solo practice, the
platform supports live multiplayer matches, weekly / monthly / all-time
leaderboards, deep analytics dashboards, and a complete admin panel for content
and user management.

The codebase is split into a React + Vite frontend and a Node + Express +
Socket.io backend. Both halves are independently deployable: the frontend is a
static SPA suitable for Vercel/Netlify, and the backend is a long-lived Node
process suitable for Render/Railway/Fly.

---

## Tech Stack

| Layer        | Technology |
|--------------|------------|
| Frontend     | React 18, Vite 5, Tailwind CSS 3, React Router 6, Recharts, Socket.io-client, react-hot-toast, Axios |
| Backend      | Node.js 18+, Express 4, Socket.io 4, Zod (validation), JWT, bcryptjs, Helmet, express-rate-limit, Compression |
| Database     | MongoDB (Mongoose 8). Falls back to an in-memory store if Mongo is unavailable. |
| Realtime     | Socket.io with JWT-authenticated handshake for multiplayer rooms |
| Security     | Helmet (CSP in prod), strict CORS allow-list, rate-limited auth endpoints, bcrypt 12 rounds, Zod-validated request bodies |
| Deployment   | Vercel (frontend, static SPA) + Render (backend, Node web service) |

---

## PRD — Product Requirements Document

### Goals

1. Make self-study **feel like a game** — fast feedback, points, streaks, leaderboards.
2. Adapt to each learner's level so quizzes stay in the productive struggle zone.
3. Give teachers / admins a single pane of glass to manage content and users.
4. Ship a deployable FYP artefact with a clean, documented codebase.

### User Personas

- **Aisha (Student, 19)** — wants to revise for exams in short bursts; values
  adaptive difficulty so she doesn't waste time on too-easy questions.
- **Bilal (Competitive learner, 22)** — wants to challenge friends live and
  climb a public leaderboard; cares about real-time scoring and speed bonuses.
- **Dr. Saima (Instructor / Admin)** — wants to author questions, organize
  them into categories, and moderate abusive accounts.

### Features List

- **Auth & RBAC**: register / login / logout, JWT-based, `student` and `admin`
  roles with server- and client-side route protection.
- **Adaptive difficulty engine**: per-question level adjustment based on
  correctness, streak, and rolling accuracy. Speed bonus on top of base points.
- **Timed quiz arena**: per-question countdown, server-validated scoring,
  focus-loss tracking (anti-cheat), skip support.
- **Multiplayer rooms**: create / join by 6-letter code, host-started matches,
  live score updates via Socket.io, up to 4 players per room.
- **Leaderboards**: global all-time / weekly / monthly, and per-category.
- **Analytics**: score trend, category mastery, strongest/weakest category,
  smart recommendations.
- **History**: paginated list of past attempts with deep links to result pages.
- **Admin panel**: overview dashboard, questions CRUD, categories CRUD, users
  moderation (ban/unban/warn/promote/demote), audit log.

### User Stories

- As a student, I can register with my email and pick a category to start a quiz.
- As a student, I want the next question to adapt to my performance so I stay
  in the right difficulty zone.
- As a student, I can see a live timer and earn bonus points for fast answers.
- As a student, I can challenge friends to a multiplayer match using a code.
- As a student, I can view my accuracy trend and weakest categories over time.
- As an admin, I can add, edit, and delete questions and categories.
- As an admin, I can ban abusive users and promote trusted ones.
- As an admin, I can review every privileged action in an audit log.

---

## TRD — Technical Requirements Document

### Architecture (text diagram)

```
┌──────────────────────┐         ┌──────────────────────────────┐
│   Browser (SPA)      │         │   Render / Node web service  │
│  React + Vite build  │         │   Express + Socket.io        │
│                      │  HTTPS  │                              │
│  - Pages (lazy)      │ ──────► │  /api/auth    (rate-limited) │
│  - AuthContext       │ ◄────── │  /api/categories             │
│  - Axios w/ JWT      │         │  /api/quiz                   │
│  - Socket.io client  │ ◄──WS── │  /api/leaderboard            │
│                      │         │  /api/analytics              │
└──────────────────────┘         │  /api/admin (admin only)     │
                                 │  /api/multiplayer            │
                                 │  /api/health                 │
                                 └────────────┬─────────────────┘
                                              │
                                              ▼
                                 ┌──────────────────────────────┐
                                 │   MongoDB (Atlas or local)   │
                                 │   collections: users,         │
                                 │   categories, questions,      │
                                 │   quizattempts, auditlogs,    │
                                 │   multiplayerrooms            │
                                 └──────────────────────────────┘
```

### API Endpoints

| Method | Path                                | Auth      | Description |
|--------|-------------------------------------|-----------|-------------|
| GET    | `/api/health`                       | —         | Health check (`{ status: "ok" }`) |
| POST   | `/api/auth/register`                | —         | Register (email, password, name) |
| POST   | `/api/auth/login`                   | —         | Login, returns JWT |
| GET    | `/api/auth/me`                      | Bearer    | Current user |
| GET    | `/api/categories`                   | Bearer    | List active categories with question counts |
| POST   | `/api/categories`                   | Admin     | Create category |
| PATCH  | `/api/categories/:id`               | Admin     | Update category |
| DELETE | `/api/categories/:id`               | Admin     | Archive category |
| POST   | `/api/quiz/start`                   | Bearer    | Start a new quiz attempt |
| POST   | `/api/quiz/answer`                  | Bearer    | Submit an answer |
| POST   | `/api/quiz/skip`                    | Bearer    | Skip the current question |
| POST   | `/api/quiz/:id/finish`              | Bearer    | Force-finish an attempt |
| GET    | `/api/quiz/history/me`              | Bearer    | User's recent attempts (capped) |
| GET    | `/api/quiz/:id`                     | Bearer    | Get an attempt by ID |
| GET    | `/api/leaderboard`                  | Bearer    | Global leaderboard (period, limit) |
| GET    | `/api/leaderboard/category/:id`     | Bearer    | Leaderboard for a category |
| GET    | `/api/analytics/me`                 | Bearer    | Personal analytics dashboard |
| GET    | `/api/analytics/admin/overview`     | Admin     | Platform-wide overview |
| GET    | `/api/admin/questions`              | Admin     | Paginated questions list |
| POST   | `/api/admin/questions`              | Admin     | Create question |
| PATCH  | `/api/admin/questions/:id`          | Admin     | Update question |
| DELETE | `/api/admin/questions/:id`          | Admin     | Delete question |
| GET    | `/api/admin/users`                  | Admin     | Paginated users list |
| POST   | `/api/admin/users/:id/moderate`     | Admin     | ban / unban / warn / promote / demote |
| GET    | `/api/admin/audit`                  | Admin     | Recent audit log entries |
| POST   | `/api/multiplayer`                  | Bearer    | Create a multiplayer room |
| POST   | `/api/multiplayer/join`             | Bearer    | Join a room by 6-letter code |
| GET    | `/api/multiplayer/:id`              | Bearer    | Get a room by ID |
| POST   | `/api/multiplayer/:id/start`        | Bearer    | Host starts the match |
| POST   | `/api/multiplayer/:id/answer`       | Bearer    | Submit an answer in a live match |

### DB Schema (Mongoose collections)

- **users** — `name`, `email` (unique), `passwordHash`, `role` (`student`/`admin`),
  `status` (`active`/`banned`), `streak`, `points`, `avatarColor`, `warnings`, timestamps.
- **categories** — `name` (unique), `description`, `icon`, `color`, `active`, timestamps.
- **questions** — `categoryId`, `text`, `options[]`, `correctIndex`, `difficulty`,
  `explanation`, `tags[]`, `active`, timestamps. Indexed on
  `{ categoryId, active, difficulty }` and a text index on `text`.
- **quizattempts** — `userId`, `categoryId`, `categoryName`, `mode`, `fixedDifficulty`,
  `plannedLength`, `timePerQuestionSec`, `status`, `startedAt`, `finishedAt`,
  `currentLevel`, `correctStreak`, `score`, `correctCount`, `wrongCount`,
  `skippedCount`, `focusLossEvents`, `askedQuestionIds[]`, `responses[]`.
- **multiplayerrooms** — `code` (unique), `hostId`, `categoryId`, `categoryName`,
  `plannedLength`, `timePerQuestionSec`, `status`, `currentIndex`,
  `questionIds[]`, `players[]`, `startedAt`, `finishedAt`, timestamps.
- **auditlogs** — `actorId`, `actorName`, `action`, `meta` (Mixed), timestamps.

### Environment Variables

See `backend/.env.example` and `frontend/.env.example`. Key variables:

**Backend**
- `NODE_ENV` — `development` or `production`
- `PORT` — server port (Render injects this automatically)
- `JWT_SECRET` — long random string; required to be non-default in production
- `JWT_EXPIRES_IN` — e.g. `7d`
- `BCRYPT_ROUNDS` — `12` recommended in production
- `CLIENT_ORIGIN` — comma-separated list of allowed CORS origins
- `MONGODB_URI` — MongoDB connection string
- `SEED_ON_START` — seed demo data on first start if DB is empty
- `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX`, `AUTH_RATE_LIMIT_MAX`

**Frontend**
- `VITE_API_BASE` — backend URL (no trailing slash). Leave empty in dev (Vite proxies `/api`).

### Third-party Services

- **MongoDB Atlas** — managed MongoDB (free tier works for FYP scale).
- **Google Fonts** — Plus Jakarta Sans + Space Grotesk (loaded via `<link>` in `index.html`).

---

## Project Structure

```
.
├── backend/                  Express + Socket.io API
│   ├── src/
│   │   ├── config/           env, db (Mongoose + memory fallback)
│   │   ├── middleware/       auth, validate, error
│   │   ├── modules/
│   │   │   ├── auth/         login/register/me, JWT, user.model
│   │   │   ├── category/     public + admin CRUD
│   │   │   ├── quiz/         adaptive engine, scoring, attempts
│   │   │   ├── leaderboard/  global / category / weekly
│   │   │   ├── analytics/    student dashboard + admin overview
│   │   │   ├── admin/        questions, users, audit log
│   │   │   └── multiplayer/  rooms + Socket.io gateway
│   │   ├── utils/            token, http helpers
│   │   ├── seed.js           default categories + 60 sample questions
│   │   └── index.js          server bootstrap
│   ├── .env.example
│   ├── nodemon.json
│   └── package.json
│
├── frontend/                 React + Vite + Tailwind app
│   ├── src/
│   │   ├── api/              axios client + module APIs
│   │   ├── components/       Layout, Sidebar, Topbar, Modal, PasswordInput,
│   │   │                     TextField, Skeleton, Empty, StatCard, etc.
│   │   ├── context/          AuthContext
│   │   ├── hooks/            useAsync
│   │   ├── lib/              socket, routePrefetch
│   │   ├── pages/
│   │   │   ├── student/      Dashboard, QuizSetup, QuizArena, Result,
│   │   │   │                 Leaderboard, Analytics, History,
│   │   │   │                 Multiplayer Lobby/Room
│   │   │   └── admin/        Overview, Questions, Categories, Users, Audit
│   │   ├── utils/            validation, authStorage
│   │   ├── App.jsx           router + protected routes + page transitions
│   │   └── main.jsx
│   ├── public/               favicon, 404.html
│   ├── .env.example
│   ├── vercel.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── vite.config.js
│   └── package.json
│
├── .gitignore
├── package.json              root scripts (concurrently runs both apps)
├── render.yaml               Render.com deployment config (backend)
└── README.md
```

---

## Setup & Installation

### Prerequisites

- **Node.js 18+** (tested on Node 20)
- **npm 9+**
- (Optional) A MongoDB instance — local or Atlas. The app falls back to an
  in-memory store if `MONGODB_URI` is unreachable, so you can develop without Mongo.

### 1. Clone & install

```bash
git clone https://github.com/realmrhak/Estudy.git
cd Estudy
npm run install:all
```

This installs dependencies in `backend/`, `frontend/`, and the root `concurrently` tool.

### 2. Configure environment

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Defaults work for local development. Adjust `JWT_SECRET`, `MONGODB_URI`, and
`CLIENT_ORIGIN` for production.

### 3. Seed demo data (optional but recommended)

```bash
npm run seed
```

Creates **6 categories**, **60 sample questions** across easy/medium/hard, and
two demo accounts:

| Role    | Email                      | Password    |
|---------|----------------------------|-------------|
| Admin   | `admin@estudy.app`     | `admin123`  |
| Student | `student@estudy.app`   | `student123`|

---

## Running Locally

From the project root:

```bash
npm run dev
```

This launches:

- **API** at <http://localhost:5001> (with `/api/health` and Socket.io)
- **UI** at <http://localhost:5173> (Vite dev server with API proxied)

Open the UI, sign in with one of the demo accounts, and explore.

### Useful single-app commands

```bash
npm run dev:backend       # only the API (with nodemon)
npm run dev:frontend      # only the UI
npm run build:frontend    # production build to frontend/dist
npm test                  # adaptive engine unit tests
```

---

## Deployment Guide

### Frontend → Vercel

1. Push this repository to GitHub.
2. In Vercel, **Import Project** and select this repo.
3. Configure the project:
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build` (auto-detected from `vercel.json`)
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
4. Add an environment variable in the Vercel dashboard:
   - `VITE_API_BASE` = your deployed backend URL (e.g. `https://estudy-api.onrender.com`), **no trailing slash**.
5. Deploy. Vercel will use the included `vercel.json` for SPA routing and asset caching.

### Backend → Render

1. In Render, **New → Web Service** and connect the same GitHub repo.
2. Configure the service:
   - **Root Directory**: `backend`
   - **Runtime**: Node
   - **Build Command**: `npm install --omit=dev`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
3. Add environment variables (also see `render.yaml` for an equivalent blueprint):
   - `NODE_ENV` = `production`
   - `JWT_SECRET` = a long random string (use Render's "Generate Value")
   - `BCRYPT_ROUNDS` = `12`
   - `MONGODB_URI` = your MongoDB Atlas connection string
   - `CLIENT_ORIGIN` = your Vercel frontend URL (e.g. `https://estudy.vercel.app`)
   - `SEED_ON_START` = `true` (one-time seeding)
4. Deploy. Render will hit `/api/health` to confirm the service is up.

> The included `render.yaml` lets you use Render's Blueprint feature:
> **New → Blueprint** → pick the repo → Render reads `render.yaml` and creates
> the service with the correct settings.

### Connecting the two

Once both are deployed:

1. Set `VITE_API_BASE` on Vercel to the Render backend URL.
2. Set `CLIENT_ORIGIN` on Render to the Vercel frontend URL.
3. Trigger a redeploy on both so the new env values take effect.

---

## Environment Variables Reference

### Backend (`backend/.env`)

| Variable               | Default                              | Required in prod | Description |
|------------------------|--------------------------------------|------------------|-------------|
| `NODE_ENV`             | `development`                        | yes              | `production` enables strict CSP, hides startup logs |
| `PORT`                 | `5001`                               | no (Render sets) | Express listen port |
| `JWT_SECRET`           | random dev string                    | yes              | Signs JWTs — must be a long random string |
| `JWT_EXPIRES_IN`       | `7d`                                 | no               | JWT lifetime |
| `BCRYPT_ROUNDS`        | `10` dev / `12` prod                 | no               | bcrypt cost factor |
| `CLIENT_ORIGIN`        | `http://localhost:5173`              | yes              | Comma-separated CORS allow-list |
| `MONGODB_URI`          | `mongodb://127.0.0.1:27017/estudy` | yes            | MongoDB connection string |
| `SEED_ON_START`        | `true`                               | no               | Seed DB if empty |
| `RATE_LIMIT_WINDOW_MS` | `60000`                              | no               | Global rate-limit window |
| `RATE_LIMIT_MAX`       | `300`                                | no               | Max requests per window (global) |
| `AUTH_RATE_LIMIT_MAX`  | `10`                                 | no               | Max auth requests per window |
| `BODY_LIMIT`           | `1mb`                                | no               | JSON body size limit |

### Frontend (`frontend/.env.local`)

| Variable        | Default | Description |
|-----------------|---------|-------------|
| `VITE_API_BASE` | (empty) | Backend URL without trailing slash. Empty in dev → Vite proxies `/api`. |

---

## Adaptive Difficulty Algorithm

Located in `backend/src/modules/quiz/adaptive.js`. After every answer:

1. **Score** = base difficulty points (50 / 100 / 150) + speed bonus (up to 40% of base).
2. **Level adjustment** combines:
   - last answer correctness
   - rolling correct/wrong streak
   - recent accuracy across the user's past responses in this category
3. **Level is clamped** between `easy(0)` and `hard(2)`.
4. **Next question** is picked from the target difficulty pool, excluding already-asked IDs.

Unit tests: `npm test` (runs `backend/src/modules/quiz/adaptive.test.js`).

---

## Security Notes

- Passwords hashed with **bcryptjs** at 12 rounds in production (10 in dev).
- JWT signed with a strong `JWT_SECRET` (the server refuses to start in
  production if it's still the dev placeholder).
- All write endpoints validate input via **Zod** schemas; the validated,
  trimmed output replaces `req.body`.
- All admin endpoints gated by `requireRole('admin')`.
- **Rate limiting**: 300 req/min per IP globally, 10 req/min on `/api/auth/*`
  to mitigate brute force.
- **Helmet** adds standard security headers; in production a strict CSP is
  enforced (no inline scripts, no eval, fonts limited to Google Fonts).
- **CORS** restricted to a comma-separated allow-list via `CLIENT_ORIGIN`.
- **NoSQL injection**: all queries use Mongoose's typed schemas; user-supplied
  search strings are escaped before being wrapped in `RegExp`.
- **Error responses**: in production, 5xx errors return a generic message —
  no stack traces leak to the client.
- Frontend tokens are stored under a single, clearly-named localStorage key
  (`estudy_token`). The code is structured so this can be swapped to httpOnly
  cookies when frontend and backend share a domain (see
  `frontend/src/utils/authStorage.js` for the documented migration path).
- Anti-cheat: focus-loss events tracked client-side and aggregated per
  attempt; flagged in summary when ≥ 3.

---

## License

Educational / academic use — Final Year Project, GC University Faisalabad.
