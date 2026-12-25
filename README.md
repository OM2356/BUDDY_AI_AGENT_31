# Buddy Elder AI

An accessible, multilingual AI companion, scam-protection shield, daily wellness check-in, digital safety lesson hub, medication/appointment reminder manager, and caregiver portal built for older adults and their families.

## Architecture Overview

- **Frontend**: React 19 + TypeScript + Tailwind CSS v4 (`src/`) using a custom History API `WebRouter` (`src/lib/router.tsx`) and a single same-origin API client (`src/lib/api.ts`).
- **Backend API**: Express TypeScript router (`server/app.ts`) mounted both in local/Cloud Run/Railway mode (`server.ts`) and as a single Vercel serverless function (`api/index.ts` -> `server/vercel-handler.ts`).
- **Database**: PostgreSQL via `DATABASE_URL` (`server/pg-db.ts` + `migrations/*.sql` + `server/pg-schema.ts`) with automatic local Node 22 `node:sqlite` fallback (`server/sqlite-db.ts`) in development when `DATABASE_URL` is unset. In production (`NODE_ENV=production` or `VERCEL=1`), missing `DATABASE_URL` fails closed with JSON `503 DATABASE_NOT_PERSISTENT`.
- **AI Engine**: Server-side `@google/genai` SDK (`server/ai.ts`) using `GEMINI_API_KEY` (default `gemini-4-hydrogen` with `gemini-3.5-flash-lite` fallback), plus deterministic `heuristic_fallback` scam detection when AI is unavailable.

## Environment Variables (Names Only)

| Variable | Required In Prod | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string (Neon pooled URL recommended) |
| `JWT_SECRET` | Yes (>= 16 chars) | Secret used to sign HttpOnly session JWTs |
| `GEMINI_API_KEY` | Yes (for AI chat) | Server-side Gemini API key (never prefixed with `VITE_`) |
| `GEMINI_MODEL` | No | Optional model override (default `gemini-4-hydrogen`) |
| `ADMIN_PASSCODE` | Yes (for admin portal) | Server-verified passcode; hosted deployments have no admin access without it |
| `SMTP_URL`, `MAIL_FROM` | For password reset | SMTP details and sender address; needs `APP_URL` |
| `CRON_SECRET` | On Vercel | Protects the reminder cron endpoint |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | No | Fixed push keys; otherwise created once and stored in the database |
| `BUDDY_MESSAGING_NUMBER` | No | Official WhatsApp/SMS number displayed during HELLO onboarding |
| `APP_URL` | Recommended | Canonical production origin (`https://buddy-ai-agent-3103.vercel.app`) |
| `ALLOWED_ORIGINS` | Recommended | Comma-separated allowed origins for CORS/CSRF checks |

## Run It

### With PostgreSQL (Docker)

```bash
npm install
npm run setup
docker compose up --build
```

`npm run setup` creates `.env` with random secrets. Docker Compose starts PostgreSQL and the app, and the app creates its tables. Open `http://localhost:3000`. Data is kept in the `buddy-db` volume.

### Without Docker

```bash
npm install
npm run setup
npm run dev
```

This uses a local SQLite file in `data/`. To use PostgreSQL instead, set `DATABASE_URL` in `.env`.

## Deploy

1. Create a PostgreSQL database (for example on Neon) and copy its connection string.
2. Set `DATABASE_URL`, `JWT_SECRET`, `ADMIN_PASSCODE`, `APP_URL` and `GEMINI_API_KEY` on the host. Tables are created on first start.
3. Deploy the `Dockerfile` to any container host, or the repository to Vercel. The site must use HTTPS for notifications and voice to work.
4. **Vercel only:** nothing stays running between requests, so call `GET /api/cron/reminders` every minute with the header `Authorization: Bearer <CRON_SECRET>` from a scheduler. Without it, reminders appear only while Buddy is open. Container hosts do this themselves.

Database certificates are verified. If your provider uses a private certificate, set `sslmode` in `DATABASE_URL` accordingly.

## Forgotten Passwords

With `SMTP_URL`, `MAIL_FROM` and `APP_URL` set, "Forgot your password?" emails a one-time link that lasts an hour. In local development without them, the link is printed in the server log. If someone is locked out and email is unavailable, the site owner can create a link:

```bash
npm run reset-link -- person@example.com
```

With Docker Compose, set `APP_URL` first and use `docker compose exec app node scripts/reset-link.ts person@example.com`.

## Reminders

A due reminder appears as an alert while Buddy is open. People who turn on notifications also receive it on that device when Buddy is closed. Completing a daily or weekly reminder moves it to its next occurrence. WhatsApp and SMS delivery is not implemented: no messaging provider is connected.

## Quality & Build Scripts

- `npm run lint` — TypeScript check for frontend & shared types
- `npm run lint:api` — Strict TypeScript check for server, API, scripts, and shared modules
- `npm run check:api` — Bundles `api/index.ts` via esbuild for Vercel compatibility
- `npm run build` — Builds production frontend bundle into `dist/`
- `npm test` — Runs Vitest unit & integration tests (`tests/api.test.ts`, `tests/dates.test.ts`, `tests/push.test.ts`, `tests/password-reset.test.ts`, `tests/vercel.test.ts`)
- `npm run diagnose:gemini` — Checks `GEMINI_MODEL`, `GEMINI_API_KEY`, and live response
- `npm run verify:hello -- HELLO-XXXX` — Verifies a senior-owned messaging onboarding token via CLI
