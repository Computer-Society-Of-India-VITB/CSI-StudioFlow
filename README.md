# CSI-StudioFlow

**Open-Source Design & Media Management System** built for **Computer Society of India — VIT Bhopal (CSI-VITB)**.  
Streamlines event planning, design task assignment, versioned asset reviews, role-based approvals, and social media handoff—engineered to run at **$0/month** on Cloudflare + Supabase.

---

## Features

- **Role-Based Access Control (RBAC):** Fail-closed permissions for `admin`, `design_team`, `media_team`, and `reviewer` roles.
- **Event & Calendar Management:** Create/edit events, assign members, and track schedules on an interactive calendar.
- **Design Tasks & Versioning:** Assign tasks, upload design submissions, track version history, and collaborate via review comments.
- **Approval Workflow:** Reviewers/Admins can approve or request changes (with server-side no-self-approval enforcement).
- **Media Handoff:** Media team accesses approved assets and logs published social links.
- **Notifications & Audit Logs:** Real-time notification feed and immutable audit trail for key actions.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, TanStack Query |
| **Backend** | Hono, TypeScript, Cloudflare Workers |
| **Database & ORM** | Supabase PostgreSQL, Drizzle ORM |
| **Auth & Security** | Google OAuth 2.0, HMAC-SHA256 signed `httpOnly` cookies |
| **CI/CD & Review** | GitHub Actions (TruffleHog, Gitleaks, TypeScript/Build gates), CodeRabbit |

---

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
cp .env.example .env   # VITE_API_BASE_URL=/api (proxies to localhost:8787)
npm run dev            # starts Vite dev server on http://localhost:5173
```

### Build & Typecheck
- **Backend:** `cd backend && npx tsc --noEmit`
- **Frontend:** `cd frontend && npm run build`

---

## Security

- All PRs are automatically scanned with **TruffleHog**, **Gitleaks**, and a **Blocked File Guard** (`.env*`, `*.pem`, `*.key`, `credentials.json`).
- Session cookies (`csi_session`) are **HMAC-SHA256 signed**, `httpOnly`, `Secure`, and re-verified against PostgreSQL on every request.
- Found a vulnerability or leaked secret? Please **do not** open a public issue—follow our [Security Policy](https://github.com/Computer-Society-Of-India-VITB/.github/blob/main/SECURITY.md) and notify the maintainers directly.

---

## Contributing

Contributions from the open-source community are welcome!
1. Fork the repo and create a feature branch from `main` (`feat/your-feature` or `fix/your-fix`).
2. Keep PRs focused, include a clear description, and ensure `tsc` / `npm run build` pass.
3. Never commit `.env` files, API keys, or credentials.
4. Open a Pull Request—automated CI checks and CodeRabbit will review your changes.

---

## License

This project is open-sourced under the **[MIT License](./LICENSE)**.

---

## Team & Contributors

- **Vaishnavi Sreekanth Nair** (`@vsn-LBS-sail`) — Backend & RBAC Architecture
- **Rohan Jaria** (`@rohanjaria1356`) — Backend & Cloudflare/Supabase Setup
- **Deepak Jain** (`@deepakjain2401`) — Frontend Integration & Proxy Setup
- **Saumya Aggarwal** (`@saumya-ag-2811`) — Frontend Development
- **Arth Rathi** (`@Arthrathi100`) — Tech1 Contributor

**Project Supervisor & Lead:** **Dhyaan Dharmesh Kanoja** (`@DhyaanKanoja11`)
