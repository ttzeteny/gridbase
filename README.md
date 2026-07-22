# GridBase

**Live site:** [gridbase-three.vercel.app](https://gridbase-three.vercel.app)

GridBase is a full-stack app for motorsport group management: sim racing leagues, karting championships, track day crews, and more.

Organisers create and run leagues. Drivers discover public groups, apply for seats, and follow calendars, results, and standings from one place.

Built as a personal learning project by [Tolnai-Tóth Zétény](https://github.com/ttzeteny).

---

## Current status

The product core is in place and deployed. Accounts, leagues, membership, seasons/events, session results, configurable scoring, and season standings all work end-to-end.

### Done

- **Auth & accounts** — register, login, JWT sessions, profile (avatar, nationality)
- **Leagues** — create, browse public leagues, edit overview, cover image, Discord link, public/private, type (sim / karting / track day / custom)
- **Membership** — apply → approve/reject; admin invites; guest drivers; roster with driver/admin roles
- **Inbox** — invite & application notifications (accept / decline / dismiss)
- **Seasons & calendar** — seasons under a league; events with practice / qualifying / race sessions; track catalog + custom tracks
- **Results** — per-session result upload (position, fastest lap, interval)
- **Scoring & standings** — configurable point allocations per league; season leaderboards from race results
- **Legal** — GDPR-aligned privacy policy page
- **UI** — dark editorial design system (DM Sans, Tailwind tokens)
- **Deployed** — frontend on Vercel, backend on Render, database on Neon

### Not built yet

- Richer result status (DNF / DNS / DSQ)
- Teams / team championships
- Refresh tokens, rate limiting, account lockout
- Free-form chat or league announcements beyond the membership inbox
- Object storage for uploads (avatars / league covers persist locally today)
- Versioned database migrations (Flyway / Liquibase)

---

## What I learned building this

GridBase started as a way to practice full-stack development from scratch. Along the way I picked up:

- **Layered backend design** — keeping controllers thin, business logic in services, and never exposing JPA entities over the wire (DTOs only)
- **Stateless auth** — JWT bearer tokens and session management
- **Relational modelling** — leagues, memberships, seasons, events, sessions, and results as a connected domain rather than isolated CRUD tables
- **Cross-origin production setups** — split hosting (Vercel + Render) means CORS, env vars, and preflight `OPTIONS` requests are real concerns, not dev-only details
- **Docker for deployment** — Render has no native Java runtime; containerising the Spring Boot app was required to ship it
- **Product thinking** — privacy policy, registration consent copy, and landing-page context for a project that handles user data

---

## Built with Cursor

I used [Cursor](https://cursor.com) throughout this project as an AI-assisted IDE. It helped most with:

- **Scaffolding & conventions** — generating DTOs, service layers, and React pages that matched patterns already in the codebase instead of inventing new ones each time
- **Deployment planning** — mapping env vars, Render vs Vercel split, Neon JDBC URLs, and the Docker workaround before touching production
- **Debugging production issues** — tracing CORS preflight failures back to root causes quickly
- **Legal & content pages** — drafting a GDPR-aligned privacy policy scoped to what the app actually collects, not generic boilerplate
- **Refactors with context** — adding `VITE_API_BASE_URL` support, asset URL helpers, and the Spring Security `.cors()` fix without breaking existing flows

I still reviewed every change, ran builds locally, and tested on the live deploy. Cursor accelerated the boring and unfamiliar parts; architectural decisions and final review stayed with me.

---

## Known limitations

| Limitation | Why |
|---|---|
| **League cover images & avatars may disappear** | Uploads are stored on Render's local filesystem. Render's disk is **ephemeral** — files are lost on redeploy or restart. A future fix is object storage (S3, Cloudflare R2, etc.). |
| **Cold starts** | The free Render backend spins down after idle time. The first request after a pause can take 30–60 seconds. |
| **Schema migrations** | Hibernate `ddl-auto=update` applies schema changes automatically. Fine for a learning project; not ideal for a large production database. |
| **No custom domain** | The app runs on default Vercel and Render URLs for now. |
| **No outbound email on Render Free** | Free web services block SMTP ports `25`, `465`, and `587`. Gmail SMTP works locally but hangs/times out on Render Free. Email verification / password reset live on the `email-auth-smtp` branch; production needs a paid Render plan or an HTTPS email API (Resend, Brevo, Gmail API, etc.). |

---

## Tech stack

### Backend (`backend/`)

| Layer | Choice |
|-------|--------|
| Language | Java 21 |
| Framework | Spring Boot 4.1 |
| API | Spring Web (REST) |
| Security | Spring Security (stateless JWT) |
| Tokens | JJWT 0.12 |
| Persistence | Spring Data JPA / Hibernate |
| Database | PostgreSQL (Neon in production) |
| Validation | Bean Validation |
| Mail | None (transactional email removed) |
| Boilerplate | Lombok |
| Build | Maven (`mvnw`) |
| Container | Docker (Render deployment) |

Architecture: **Controller → Service → Repository**, with **DTOs** on the API boundary.

### Frontend (`frontend/`)

| Layer | Choice |
|-------|--------|
| UI | React 19 |
| Language | TypeScript |
| Bundler | Vite 8 |
| Routing | React Router DOM 7 |
| Styling | Tailwind CSS v4 |
| Font | DM Sans |
| Flags | flag-icons |
| Image crop | react-easy-crop |

Patterns: functional components + hooks; API calls in `src/services/*` via a shared `apiClient` (Bearer JWT from `localStorage`).

### Production hosting

| Service | Platform | URL |
|---------|----------|-----|
| Frontend | [Vercel](https://vercel.com) | [gridbase-three.vercel.app](https://gridbase-three.vercel.app) |
| Backend | [Render](https://render.com) (Docker) | `gridbase-api.onrender.com` |
| Database | [Neon](https://neon.tech) | PostgreSQL |

---

## Local development

### Prerequisites

- Java 21
- Node.js 20+
- PostgreSQL (local or Neon connection string)

### Backend

```bash
cd backend
cp .env.example .env   # fill in DB and JWT vars
./mvnw spring-boot:run
```

API runs on `http://localhost:8081`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs on `http://localhost:5173`. Vite proxies `/api` and `/uploads` to the backend — no frontend env var needed for local dev.

Optional: copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_BASE_URL=http://localhost:8081` if you want to test the production API URL pattern locally.

---

## Repository layout

```
GridBase/
├── backend/              Spring Boot API
│   ├── Dockerfile        Render deployment
│   └── src/main/java/com/example/backend/
│       ├── controller/
│       ├── service/
│       ├── repository/
│       ├── model/
│       ├── dto/
│       ├── security/
│       └── config/
├── frontend/             React SPA (Vite)
│   ├── vercel.json       SPA routing for Vercel
│   └── src/
│       ├── pages/
│       ├── components/
│       ├── services/
│       ├── content/      Privacy policy copy
│       └── utils/
└── render.yaml           Render Blueprint
```

---

## License

Personal learning project. Source available at [github.com/ttzeteny/gridbase](https://github.com/ttzeteny/gridbase).
