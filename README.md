# Leadvertize Backend API

Node.js + Express + TypeScript backend powering the Leadvertize landing page and ready to be extended with platform modules (auth, workspaces, leads, campaigns, inbox, appointments, reporting).

## Quick Start

```bash
cp .env.example .env
npm install
npm run dev
```

The API starts on `http://localhost:5000` by default.

## Scripts

- `npm run dev` — Start development server with live reload (`tsx watch`)
- `npm run typecheck` — Run TypeScript strict type-checking
- `npm run build` — Compile TypeScript to `dist/`
- `npm start` — Run compiled production server

## Endpoints (`/api/v1`)

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/health` | Public | Health check, uptime, and landing submission counters |
| `GET` | `/api/v1/landing/config` | Public | Dynamic landing page config (pilot status, demo slots, database size options) |
| `POST` | `/api/v1/demo-requests` | Public (rate-limited) | Submit a timezone-aware demo request with consent tracking & duplicate guard |
| `GET` | `/api/v1/demo-requests` | Admin (`x-admin-api-key`) | List submitted demo requests with status filter & pagination |
| `PATCH` | `/api/v1/demo-requests/:id/status` | Admin (`x-admin-api-key`) | Update demo request status (`new`, `contacted`, `scheduled`, `completed`, `archived`) |
| `POST` | `/api/v1/pilot-updates` | Public (rate-limited) | Subscribe to pilot rollout updates with consent logging |
| `POST` | `/api/v1/chat` | Public (rate-limited) | Guardrailed landing assistant reply grounded in approved Leadvertize facts |

## Rate Limits

- Global API limit: 120 requests per 15 minutes per IP (`/api`)
- Form submissions (demo requests, pilot updates): 15 per 15 minutes per IP
- Landing chat assistant: 40 per 15 minutes per IP (separate budget so chatting never blocks a visitor from booking a demo)

## Persistence Architecture

Submissions are persisted through `src/repositories/store.repository.ts` using atomic JSON writes (`data/landing-store.json`) so development works with zero external database setup. When the team connects PostgreSQL/Prisma for the full multi-tenant application, swap only the repository implementation while preserving the API contract.
