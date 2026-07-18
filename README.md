# GridBase

GridBase is a full-stack SaaS for motorsport group management, sim racing leagues, karting championships, track day crews, and more.

Organisers create and run leagues. Drivers discover public groups, apply for seats, and follow calendars and results from one place.

---

## Current status

The product core for **ops** is in place: accounts, leagues, membership, seasons/events, and session results. Championship **scoring** (configurable points + standings) is the main gap still ahead.

### Done

- **Auth & accounts** — register, login, JWT sessions, profile (avatar, nationality)
- **Email verification** — signup requires verify link; resend from login; Gmail SMTP
- **Password reset** — forgot / reset via email
- **Leagues** — create, browse public leagues, edit overview, cover image, Discord link, public/private, type (sim / karting / track day / custom)
- **Membership** — apply → approve/reject; admin invites; guest drivers; roster with driver/admin roles
- **Inbox** — invite & application notifications (accept / decline / dismiss)
- **Seasons & calendar** — seasons under a league; events with practice / qualifying / race sessions; track catalog + custom tracks
- **Results** — per-session result upload (position, fastest lap, interval)
- **UI** — dark editorial design system (DM Sans, Tailwind tokens)

### Not built yet

- Configurable point systems & season standings / leaderboards
- Richer result status (DNF / DNS / DSQ)
- Teams / team championships
- Refresh tokens, rate limiting, account lockout (planned auth hardening)
- Free-form chat or league announcements beyond the membership inbox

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
| Database | PostgreSQL |
| Validation | Bean Validation (`spring-boot-starter-validation`) |
| Mail | Spring Mail (SMTP — e.g. Gmail App Password) |
| Boilerplate | Lombok |
| Build | Maven (`mvnw`) |
| Tests | Spring Boot Test, Security Test |

Architecture: **Controller → Service → Repository**, with **DTOs** on the API boundary (entities are not exposed).

### Frontend (`frontend/`)

| Layer | Choice |
|-------|--------|
| UI | React 19 |
| Language | TypeScript |
| Bundler | Vite 8 |
| Routing | React Router DOM 7 |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Font | DM Sans (Google Fonts) |
| Flags | flag-icons |
| Image crop | react-easy-crop (avatars / covers) |
| Lint | ESLint 10 + typescript-eslint |

Patterns: functional components + hooks; API calls in `src/services/*` via a shared `apiClient` (Bearer JWT from `localStorage`).

### Infra / config

- Env via `backend/.env` (`spring.config.import`)
- CORS for the Vite origin
- Local file uploads for avatars / league images (`/uploads/**`)
- Schema updates via Hibernate `ddl-auto=update` (no Flyway yet)

---

## Repository layout

```
GridBase/
├── backend/          Spring Boot API (port 8081)
│   └── src/main/java/com/example/backend/
│       ├── controller/
│       ├── service/
│       ├── repository/
│       ├── model/
│       ├── dto/
│       ├── security/
│       └── config/
└── frontend/         React SPA (Vite, typically :5173)
    └── src/
        ├── pages/
        ├── components/
        ├── services/
        ├── context/
        └── utils/
```

---