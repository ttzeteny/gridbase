# GridBase

Motorsport group management for sim racing leagues, karting championships, and track day crews. Organisers create groups, drivers browse public leagues and apply to join.

## Stack

- **Backend:** Java 21, Spring Boot 4, Spring Security, JWT, PostgreSQL
- **Frontend:** React, Vite, Tailwind CSS v4

## Demo features

- Register / log in / log out
- Browse public leagues
- Apply to join a league (requires login)

Coming soon: create league UI, organiser approval panel, seasons and standings.

## Setup

### Prerequisites

- Java 21+
- Node.js 20+
- PostgreSQL (or a [Neon](https://neon.tech) database)

### Backend

1. Copy env template:
   ```bash
   cp backend/.env.example backend/.env
   ```
2. Fill in `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, and `JWT_SECRET` (min 32 characters).
3. Run:
   ```bash
   cd backend
   .\mvnw.cmd spring-boot:run
   ```
   API runs at `http://localhost:8081`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173` with `/api` proxied to the backend.

## Environment variables

| Variable | Description |
|----------|-------------|
| `DB_URL` | JDBC PostgreSQL URL |
| `DB_USERNAME` | Database user |
| `DB_PASSWORD` | Database password |
| `JWT_SECRET` | HMAC secret for JWT signing (min 32 chars) |
| `JWT_EXPIRATION_MS` | Token lifetime in ms (default 86400000 = 24h) |
| `CORS_ALLOWED_ORIGINS` | Frontend origin (default `http://localhost:5173`) |

## Known limitations (demo)

- JWT stored in `localStorage` (not HttpOnly cookies) — fine for local demo, revisit before public deployment.
- Schema managed via Hibernate `ddl-auto=update` — use Flyway for production.
- Users created before password hashing was added cannot log in; register a new account.

## License

Private / demo — add license as needed.
