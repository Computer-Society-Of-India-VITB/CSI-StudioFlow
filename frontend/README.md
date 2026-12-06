# CSI Studio — Frontend

Frontend application for the **CSI Content Calendar & Design Management System** built with React, TypeScript, Vite, Tailwind CSS, shadcn/ui, Motion for React, TanStack Query, React Hook Form + Zod, and a restyled `react-big-calendar`.

> For full architectural decisions, design tokens, and role matrices, see [`PROJECT_CONTEXT.md`](./PROJECT_CONTEXT.md).

---

## Project Structure

```text
CSI Studio/
├── PROJECT_CONTEXT.md          # Single source of truth for scope & architecture
├── README.md
└── frontend/
    ├── .env.example            # VITE_API_BASE_URL configuration
    ├── index.html              # Google Fonts (Space Grotesk, Inter, JetBrains Mono)
    ├── package.json
    ├── tailwind.config.ts
    └── src/
        ├── components/
        │   ├── ui/             # shadcn/ui primitives (Radix UI + Tailwind tokens)
        │   ├── shared/         # StatusBadge, StateViews, ProgressBar, MotionPrimitives
        │   ├── calendar/       # EventFormModal, EventSidePanel
        │   ├── designs/        # TaskFormModal, DesignUploadDialog
        │   └── media/          # RecordPublicationDialog
        ├── hooks/
        │   ├── useAuth.tsx     # httpOnly cookie session + useRole() UI helpers
        │   ├── useTheme.tsx    # Light / Dark / System token switcher
        │   └── useQueries.ts   # TanStack Query hooks wrapping all services
        ├── layouts/
        │   └── AppShell.tsx    # Collapsible sidebar, mobile drawer, global search, top bar
        ├── lib/
        │   ├── apiClient.ts    # Fetch wrapper with credentials: 'include'
        │   ├── status.ts       # 6 workflow statuses (color + icon), roles, categories
        │   └── utils.ts        # Class merging & date formatting helpers
        ├── pages/              # Dashboard, Calendar, Events, EventDetail, DesignTasks,
        │                       # Approvals, MediaHandoff, Notifications, TeamManagement, Settings, Login
        ├── services/           # One typed API module per resource, each with USE_MOCK flag
        ├── styles/calendar.css # Custom CSS-variable theme for react-big-calendar
        └── types/index.ts      # Strict domain types & DTOs
```

---

## Local Development

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Build & type-check:

```bash
cd frontend
npm run build
```

---

## Plugging In the Hono Backend

1. Set `VITE_API_BASE_URL` in `frontend/.env` to your Cloudflare Workers / Hono URL (e.g. `https://api.csi-studio.workers.dev` or `http://localhost:8787`).
2. Ensure the backend CORS configuration allows your Cloudflare Pages origin with `credentials: true`, because `apiClient.ts` sends `credentials: 'include'` for `httpOnly` cookie authentication.
3. Flip `export const USE_MOCK = false` in each resource file under `frontend/src/services/` as endpoints go live:
   - `auth.ts` → `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`
   - `users.ts` → `GET /api/users`, `PATCH /api/users/:id`
   - `events.ts` → `GET /api/events`, `POST /api/events`, `GET /api/events/:id`, `PATCH /api/events/:id`
   - `tasks.ts` → `GET /api/tasks`, `POST /api/tasks`, `PATCH /api/tasks/:id`
   - `designs.ts` → `GET /api/designs`, `POST /api/designs`, `GET /api/designs/:id/versions`, `POST /api/designs/:id/versions`, `POST /api/comments`
   - `approvals.ts` → `POST /api/approvals/:id`
   - `media.ts` → `GET /api/designs?readyForMedia=true`, `POST /api/publications`
   - `analytics.ts` → `GET /api/analytics`
   - `notifications.ts` → `GET /api/notifications`, `PATCH /api/notifications/:id`, `POST /api/notifications/read-all`
4. While `USE_MOCK = true`, use the **Preview Role (Mock)** switcher inside the top-right profile menu to inspect how the UI adapts across `Admin`, `Design Team`, `Media Team`, and `Management / Reviewer`.
