# CSI-StudioFlow

Internal Design & Media Management System for **Computer Society of India — VITB**.

## Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, TanStack Query (`frontend/`)
- **Backend:** Hono, Drizzle ORM, Cloudflare Workers (`backend/`)
- **Database & Auth:** Supabase PostgreSQL + Google OAuth 2.0 (`httpOnly` signed session cookies)

## Local Development

### 1. Backend (`backend/`)
```bash
cd backend
npm install
cp .env.example .env   # fill in DATABASE_URL, SESSION_SECRET, GOOGLE_CLIENT_ID
npm run db:generate    # generate Drizzle migrations
npm run db:migrate     # apply migrations to PostgreSQL
npm run dev            # starts Wrangler dev server on http://localhost:8787
```

### 2. Frontend (`frontend/`)
```bash
cd frontend
npm install
cp .env.example .env   # VITE_API_BASE_URL=/api (uses Vite proxy to localhost:8787)
npm run dev            # starts Vite dev server on http://localhost:5173
```

## Build & Typecheck
- Backend: `cd backend && npx tsc --noEmit`
- Frontend: `cd frontend && npm run build`
