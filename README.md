# CSI-StudioFlow

A simple, open-source **Design & Media Workflow Platform** built by students at **CSI-VITB** (Computer Society of India — VIT Bhopal).

We built this to replace messy WhatsApp threads and lost Google Drive links with one clean place to plan events, assign design tasks, review versions, approve assets, and hand them off to the media team—all hosted for **$0/month**.

---

## What It Does

- **Events & Calendar:** Plan upcoming club events, assign team members, and see everything on one calendar.
- **Design Tasks & Versions:** Track who is working on what, upload new design versions, and leave feedback in one place.
- **Approvals:** Reviewers and admins can approve designs or request changes (and you can't approve your own work).
- **Media Handoff:** Once a design is approved, the media team can grab it and log where it was posted.
- **Role-Based Access:** Clean permissions for `admin`, `design_team`, `media_team`, and `reviewer`.

---

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, TanStack Query
- **Backend:** Hono on Cloudflare Workers
- **Database:** Supabase PostgreSQL + Drizzle ORM
- **Auth:** Google OAuth 2.0 with signed `httpOnly` cookies
- **CI & Reviews:** GitHub Actions (TruffleHog, Gitleaks, TypeScript checks) + CodeRabbit

---

## Running It Locally

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env   # add your DATABASE_URL, SESSION_SECRET, GOOGLE_CLIENT_ID
npm run db:generate
npm run db:migrate
npm run dev            # runs on http://localhost:8787
```

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env   # VITE_API_BASE_URL=/api
npm run dev            # runs on http://localhost:5173
```

---

## Security & Contributing

- **Security:** Never commit `.env` files, API keys, or credentials (CI will block them automatically). If you spot a security issue, please reach out to the maintainers privately instead of opening a public issue.
- **Contributing:** Pull requests are always welcome! Fork the repo, create a branch from `main`, make sure `tsc` / `npm run build` pass, and open a PR.

---

## License

Open-sourced under the **[MIT License](./LICENSE)**.

---

## Built By

- **Vaishnavi Sreekanth Nair** (`@vsn-LBS-sail`) — Team Lead, Backend & RBAC Architecture
- **Rohan Jaria** (`@rohanjaria1356`) — Backend & Cloudflare/Supabase Setup
- **Deepak Jain** (`@deepakjain2401`) — Frontend Integration & Proxy Setup
- **Saumya Aggarwal** (`@saumya-ag-2811`) — Frontend Development
- **Arth Rathi** (`@Arthrathi100`) — Tech1 Contributor

**Project Supervisor:** **Dhyaan Dharmesh Kanoja** (`@DhyaanKanoja11`)
