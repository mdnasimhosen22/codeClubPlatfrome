# 🚀 CodeClub Platform

> The official website & management system of a university **Computer Department Programming Club**.

A full-stack platform to run a programming club end-to-end — members, wings (divisions), events, attendance & certificates, problem practice, contests, leaderboards, learning resources, blogs, projects, notices, recruitment, gallery, committee and alumni.

**Scale target:** 1,000 members · 200 concurrent users.
**Out of scope (v1):** in-site online judge / code execution. Problems & contests link to external platforms (Codeforces, LeetCode, AtCoder, CodeChef) — only tracking, ranking and points happen here.

---

## ✨ What it does

| Area | Highlights |
|------|-----------|
| 🔐 **Auth** | Register → email verify → admin approve → login. JWT access + rotating refresh tokens, bcrypt, login lockout, forgot/reset password. |
| 🪽 **Wings** | Data-driven divisions (CP, Web, App, ML, Security, Game). Reusable wing page, join-request flow, inline manage panel for leads. |
| 📅 **Events** | Workshops, seminars, contests, hackathons. Capacity + waitlist auto-promotion, CSV export, live countdown. |
| ✅ **Attendance** | Rotating QR (new token every 30s) + manual marking. Rejects expired/reused tokens. |
| 🏆 **Certificates** | Unique IDs (`CC-2026-000123`), on-demand PDF with QR, public `/verify/:certId` page, revoke support. |
| 🧩 **Problems** | Browse/filter, mark solved (points), bookmarks, progress dashboard with charts, discussion. |
| 🏁 **Contests** | Registration, standings, admin results upload (rank → points). |
| 📊 **Points & Leaderboard** | Immutable `PointLog` audit trail, per-wing/monthly leaderboards, 5-min cache, tie-breaks. |
| 📚 **Content** | Resources, roadmaps, blogs (markdown + moderation), project showcase, notices, gallery, committee, alumni, recruitment, notifications, global search. |
| 🛠️ **Admin** | Dashboard analytics, member/role management, activity log, editable settings & point rules. |

---

## 🧭 How it works (step by step)

### Three layers

```
🌐 Frontend (React)          → what you see & click in the browser
🔌 Backend (Express API)     → business logic (points, approvals, verify, ...)
🗄️ Database (MongoDB Atlas)  → all data stored in the cloud
```

### Request flow (what happens on every click)

```
User clicks a button
   ↓
React component → API call (axios, base /api/v1)
   ↓
Express route → middleware (auth / RBAC / validation)
   ↓
Controller → Service (business logic) → Model (Mongoose) → MongoDB
   ↓
Response returns → UI updates
```

*Example:* clicking **"Mark as solved"** → `POST /api/v1/problems/:id/solve` → auth check → service awards points + writes `Solve` + `PointLog` → response `{ solved: true, pointsAwarded: 3 }`.

### Where data is stored

| What | Collection |
|------|-----------|
| User accounts | `users` |
| Wing join requests / memberships | `wingmemberships` |
| Events + registrations | `events` · `eventregistrations` |
| Solves + points audit | `solves` · `pointlogs` |
| Certificates | `certificates` |

### The account lifecycle (why login needs 3 steps)

```
Register → pending_verification
   ↓ click verification link
Email verified → pending_approval
   ↓ admin approves (in /admin)
Active → login works
```

In **development** (no SMTP configured), the register response returns a direct
`verificationUrl`, and the UI shows a **"Verify my email"** button so you can
complete the flow without real email.

---

## 🎯 Feature walkthrough (what you can do)

| Module | What you can do |
|--------|----------------|
| **Auth** | Register, verify email, login/logout, forgot/reset password, change password |
| **Wings** | Browse 6 wings, join (pending request), leads approve/reject in the manage panel |
| **Events** | Browse upcoming/past, register (capacity → waitlist), live countdown |
| **Problems** | Browse/filter/search, mark solved (+points), bookmark, progress dashboard with charts, discussion |
| **Contests** | Browse, register, view standings; admins upload results (rank → points) |
| **Points** | Auto-awarded for solves, attendance, contests, approved projects/blogs |
| **Leaderboard** | Overall / monthly / per-wing rankings with tie-breaks |
| **Attendance** | Organiser rotating QR + manual marking; rejects expired/reused tokens |
| **Certificates** | Issue with unique ID, download PDF (QR inside), public verify page |
| **Resources** | Video/book/article/cheatsheet list + per-wing roadmaps |
| **Blog** | Members submit (markdown) → moderator approves/rejects → published |
| **Projects** | Submit → approve → showcase (featured flag) |
| **Gallery** | Photo albums with lightbox |
| **Committee** | Current/past committee + advisors, archived by year |
| **Alumni** | Profiles (batch, company, LinkedIn), mentorship offers |
| **Notices** | Pinned/audience-targeted notices on the home page |
| **Recruitment** | Drives, applications, status flow (pending → accepted) |
| **Notifications** | In-app bell + unread count |
| **Search** | Global search across members, events, problems, resources |
| **Admin** | Dashboard analytics, approve members, change roles, activity log, settings/point rules |

### Point sources (editable in Settings)

| Source | Default points |
|--------|---------------|
| Easy / Medium / Hard solve | 1 / 3 / 5 |
| Event attendance | 5 |
| Contest participation | 5 |
| Contest rank 1 / 2 / 3 | 20 / 15 / 10 |
| Approved project | 10 |
| Approved blog | 5 |

---

## 🧱 Tech Stack

| Layer | Choice |
|------|--------|
| **Frontend** | React 19 + Vite · React Router v6 · Tailwind CSS · TanStack Query · React Hook Form + Zod · Recharts · lucide-react |
| **Backend** | Node.js 20 + Express (REST · JSON · base path `/api/v1`) |
| **Database** | MongoDB (Atlas) + Mongoose |
| **Auth** | JWT access (15 min, in body) + refresh (7 days, httpOnly cookie, hashed in DB) · bcrypt (cost 10) |
| **Validation** | Zod (client + server) |
| **Files** | Cloudinary (images/PDFs) — never local disk |
| **Email** | Nodemailer (SMTP — Brevo / Resend configurable) |
| **PDF / QR** | pdf-lib + qrcode |
| **Jobs** | node-cron |
| **Security** | helmet · cors (whitelist) · express-rate-limit · express-mongo-sanitize · xss |
| **Export** | json2csv |
| **Tests** | Jest + Supertest (API) · Vitest (UI) |

Language: **JavaScript (ES modules)** throughout.

---

## 🏗️ Architecture

### Monorepo

```
club-platform/
├── package.json            # npm workspaces + shared scripts
├── .env.example            # root reference
├── README.md
├── docs/API.md             # full API reference (tables)
├── client/                 # React frontend (Vite)
│   └── src/
│       ├── api/            # axios client + per-module API wrappers
│       ├── components/     # Navbar, Footer, cards, ui/* (Button, Input, Tabs...)
│       ├── context/        # Auth, Theme, Toast
│       ├── layouts/        # RootLayout, AuthLayout, AdminLayout
│       ├── pages/          # one file per route
│       ├── utils/          # constants
│       ├── App.jsx         # route table
│       └── main.jsx        # entry
└── server/                 # Express API
    ├── .env.example
    └── src/
        ├── config/         # env, db, email, cloudinary
        ├── models/         # Mongoose schemas (all collections)
        ├── routes/         # thin route definitions
        ├── controllers/    # request/response only
        ├── services/       # business logic (points, certs, waitlist, ...)
        ├── middleware/     # auth, rbac, validate, rate limit, error handler
        ├── validators/     # Zod schemas (server side)
        ├── jobs/           # node-cron
        ├── utils/          # ApiError, ApiResponse, jwt, logger, ...
        └── seed/           # seed script
```

### Server layering

```
routes → middleware (auth / rbac / validate) → controllers → services → models
```

- **Controllers** only translate HTTP → service calls and back.
- **Services** own all business logic (points math, certificate generation, waitlist promotion, role checks).

### Standard responses

```jsonc
// success
{ "success": true, "data": { ... }, "meta": { "page": 1, "limit": 20, "total": 42, "totalPages": 3 } }
// error
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "...", "fields": { "email": "..." } } }
```

Pagination everywhere: `?page=1&limit=20` (max 100). Proper status codes: `200, 201, 400, 401, 403, 404, 409, 429, 500`.

---

## 👥 Roles & Permissions

Roles (rank order): `guest < member < moderator < wing_lead < secretary < president < superadmin`.

A higher rank inherits lower-role privileges. **`wing_lead` is the only wing-scoped role** — enforced server-side.

| Action | Member | Moderator | Wing Lead | Secretary | President / Superadmin |
|--------|:------:|:---------:|:---------:|:---------:|:----------------------:|
| Create event / problem / contest / notice | ✕ | ✕ | own wing | ✓ | ✓ |
| Approve blog / project | ✕ | ✓ | own wing | ✓ | ✓ |
| Approve member accounts | ✕ | ✕ | ✕ | ✓ | ✓ |
| Change roles | ✕ | ✕ | ✕ | ✕ | ✓ |
| Issue certificates | ✕ | ✕ | own events | ✓ | ✓ |
| View activity log / settings | ✕ | ✕ | ✕ | ✕ | ✓ |

RBAC middleware: `requireRole(...)`, `requireWingAccess(wingId)`, `requireWingManager(Wing)`.

---

## 🚀 Quick Start (< 15 minutes)

### Prerequisites
- **Node.js ≥ 20** (tested on Node 24) and **npm ≥ 10**
- A MongoDB database — [MongoDB Atlas](https://www.mongodb.com/atlas) free tier (recommended) or local `mongod`

### Steps

```bash
# 1. Install everything (both workspaces)
npm install

# 2. Create your environment file
cp server/.env.example server/.env
#    → edit server/.env and set MONGODB_URI (and JWT secrets for production)

# 3. Seed the database
npm run seed

# 4. Run in development
npm run dev
```

Open **http://localhost:5173**.

### Seed credentials

| Account | Email | Password |
|---------|-------|----------|
| Superadmin | `admin@codeclub.edu` | `Admin@12345` |
| Sample member (1–6 are wing leads) | `member1@student.edu` … `member20@student.edu` | `Member@123` |

> Change `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` in `.env` before seeding any shared environment.

---

## 🚶 End-to-end demo (try this order)

1. **Register** a new account (`/register`) → see the **"Verify my email"** button.
2. **Verify** → account becomes *pending approval*.
3. **Login as admin** (`admin@codeclub.edu` / `Admin@12345`) → open **`/admin`**.
4. **Approve** the new member in *Pending approvals* (✓).
5. **Login** as the new member.
6. **Join a wing** (`/wings` → choose a wing → *Join wing*).
7. **Solve a problem** (`/problems` → *Mark as solved*) → watch points add up.
8. **Register for an event** (`/events` → *Register*).
9. **Check the leaderboard** (`/leaderboard`) → your rank appears.
10. **View progress** (`/progress`) → charts & streak.

---

## 📜 Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Run client + server concurrently (hot reload) |
| `npm run dev:server` | API only (nodemon) |
| `npm run dev:client` | Frontend only (Vite) |
| `npm run seed` | Seed the database |
| `npm run seed -- --refresh` | Wipe collections then seed |
| `npm test` | API tests (Jest + Supertest, in-memory Mongo) |
| `npm run test:ui` | UI tests (Vitest) |
| `npm run build` | Production client build |
| `npm start` | Start API in production |

---

## 🔑 Environment Variables

Full annotated list in [`server/.env.example`](server/.env.example). Key ones:

| Variable | Description | Default |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/codeclub` |
| `PORT` | API port | `5000` |
| `JWT_ACCESS_SECRET` | Access-token secret | *(dev fallback)* |
| `JWT_REFRESH_SECRET` | Refresh-token secret | *(dev fallback)* |
| `CORS_ORIGIN` | Allowed origins (comma-sep) | `http://localhost:5173` |
| `CLIENT_URL` | Frontend URL (for email links / verify QR) | `http://localhost:5173` |
| `EMAIL_PROVIDER` | `smtp` · `brevo` · `resend` | `smtp` |
| `SMTP_HOST/PORT/USER/PASS` | SMTP credentials | — |
| `CLOUDINARY_*` | Cloudinary credentials | — |
| `COOKIE_SECURE` | Secure cookie flag (prod = `true`) | `false` |

> **No secrets are hard-coded or committed.** `.env` is git-ignored; `.env.example` documents everything.

---

## 🗄️ Data Models

All collections (Mongoose schemas in `server/src/models/`):

`User · Wing · WingMembership · Event · EventRegistration · Attendance · Certificate · Problem · Solve · Bookmark · Sheet · DailyProblem · Comment · Contest · ContestRegistration · ContestResult · PointLog · Badge · UserBadge · Resource · Roadmap · Blog · Project · Notice · Notification · RecruitmentDrive · Application · Album · Photo · CommitteeMember · Alumni · ContactMessage · ActivityLog · Setting · RefreshToken`

Key indexes (enforced):
- `User.email` & `User.studentId` unique
- `Solve {userId, problemId}` unique → **no double points**
- `EventRegistration {eventId, userId}` unique → **one registration per event**
- `Attendance {eventId, userId}` unique → **no duplicate attendance**
- `Certificate.certId` unique
- `PointLog {userId, createdAt}`, `Notification {userId, isRead, createdAt}`, `Problem` text index + `{tags, difficulty, platform}`

---

## 🏆 Points System

Every point change writes an immutable **`PointLog`** row; `User.totalPoints` is a cached sum of that log.

| Source | Default points (editable in Settings) |
|--------|--------------------------------------|
| Easy / Medium / Hard solve | 1 / 3 / 5 |
| Daily problem bonus | +2 |
| Event attendance | 5 |
| Contest participation | 5 |
| Contest rank 1 / 2 / 3 | 20 / 15 / 10 |
| Approved project | 10 |
| Approved blog | 5 |

- Unmarking a solve writes a **negative** entry (balance always reconciles).
- Leaderboard tie-break: more **hard** solves, then earlier achievement.
- Results cached for 5 minutes.

---

## 🧪 Testing

```bash
npm test          # 54 API tests (auth, RBAC, wings, events, points, attendance, certificates, seed)
npm run test:ui   # UI tests (Vitest)
```

Tests use an **in-memory MongoDB** (`mongodb-memory-server`) — no database required. First run downloads a MongoDB binary (~80 MB) to `~/.cache/mongodb-binaries` and caches it.

Coverage focuses on auth, points, registration and certificate logic (the acceptance-critical paths). Run `npm --workspace server run test:coverage` for a report.

---

## 🌐 Deployment

### Frontend (Vercel / Netlify)
- Build command `npm run build`, output dir `client/dist`, framework preset **Vite**.
- Point the client at your deployed API and add its origin to the server's `CORS_ORIGIN`.

### Backend (Render)
- Web Service, root dir `server`, build `npm install`, start `npm start`.
- Add all env vars; set `NODE_ENV=production` and `COOKIE_SECURE=true` (requires HTTPS).

### Database (Atlas)
- Free M0 cluster. **Set up a weekly backup** (Atlas → Backup → schedule).
- Allow your service IPs in Network Access.

---

## 🔒 Security

- Passwords hashed with bcrypt (cost 10).
- Refresh tokens: rotated on every refresh, stored **hashed** (sha256), httpOnly + secure + sameSite cookie; reuse of a rotated token revokes the whole family.
- Login locked for **15 min after 5 failed attempts**.
- Zod validation on every input; NoSQL-injection sanitisation; XSS sanitisation for user markdown/HTML; file type/size checks on uploads.
- RBAC enforced **on the server** (a wing lead cannot touch another wing).
- Email & phone visible only to admins or the owner (per-field privacy).
- Sensitive fields redacted from logs.

---

## 📝 Design Decisions (documented deviations)

- **`bcryptjs`** instead of native `bcrypt` (same algorithm & cost, no native build issues on Render).
- **Tailwind v3** (PostCSS) for a stable classic config.
- **Axios** client with a 401-refresh interceptor; Vite dev proxy keeps the httpOnly cookie same-origin.
- **Role rank inheritance** (higher rank satisfies lower-role requirements).
- **Verification/reset tokens** stored hashed on the `User` document (`select: false`).
- **Rotating QR attendance** is stateless (TOTP-style HMAC over a 30s window) — no stored tokens to leak.

---

## ✅ Build Status

- [x] **Phase 1** — Setup, Auth, RBAC, Activity log
- [x] **Phase 2** — Wings, Events, Notices, Gallery, Committee
- [x] **Phase 3** — Problems, Contests, Points, Leaderboard *(MVP)*
- [x] **Phase 4** — Attendance (QR), Certificates, Resources, Blog, Projects, Recruitment, Alumni, Notifications, Search
- [x] **Phase 5** — Admin dashboard & analytics, settings, exports, dark mode, README

**54 passing API tests · client production build verified.**

---

## 🔮 Future Scope (not built in v1)

In-site online judge (Judge0) · real-time standings (WebSocket) · AI problem recommendations · mobile app · Discord/Telegram bot · mentorship matching.

---

## 📄 License

Internal university club project.
