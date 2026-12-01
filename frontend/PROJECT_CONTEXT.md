# PROJECT_CONTEXT.md — CSI Studio

**App Name:** CSI Studio (CSI Content Calendar & Design Management System)  
**Scope:** Frontend-only application (`frontend/`). Backend is developed independently (Hono + TypeScript on Cloudflare Workers, Supabase PostgreSQL via Drizzle ORM, Google OAuth 2.0, Google Drive API, Resend).  
**Hosting Target:** Cloudflare Pages (static SPA bundle with client-side routing fallback).

---

## 1. Locked Tech Stack
- **Framework:** React + TypeScript + Vite
- **Styling:** Tailwind CSS (CSS-variable design token architecture)
- **Component Primitives:** shadcn/ui (Radix UI primitives + CVA + `tailwind-merge` + `clsx`, Lucide icons)
- **Motion:** `motion` (Motion for React / Framer Motion) + CSS transitions, honoring `prefers-reduced-motion`
- **Server State:** `@tanstack/react-query`
- **Local UI State:** React Context (`AuthContext`, `ThemeContext`) + `useState` / `useReducer`
- **Forms & Validation:** `react-hook-form` + `zod` + `@hookform/resolvers`
- **Calendar Primitive:** `react-big-calendar` (with `date-fns` localizer), fully restyled via Tailwind / CSI Studio CSS variables
- **Routing:** `react-router-dom`

---

## 2. Authentication & Security Boundaries
- **Session Model:** `httpOnly` cookie issued by the backend after Google OAuth (`/api/auth/login`).
- **Frontend Auth Contract:**
  - All API fetch requests include `credentials: 'include'`.
  - No JWT or session secret is stored in `localStorage`, `sessionStorage`, or JS memory.
  - `useAuth()` / `useRole()` reads the authenticated user object (`id`, `name`, `email`, `avatarUrl`, `role`) from the backend session endpoint and exposes role-based UI helpers.
  - Role checks in the frontend are strictly for UX navigation and action visibility — the backend enforces all authorization.
- **Google Drive / File Picker:** No direct Google Drive upload or permission logic in the frontend; backend coordinates Drive storage/URLs and Google Picker selection tokens where needed.
- **Readiness / Approval Business Logic:** Rendered directly from backend payloads (never computed client-side).

---

## 3. Design Tokens (Confirmed)
- **Primary Accent ("Editorial Verdigris Teal"):**
  - Light mode: `#0F766E` (`--primary`), hover `#0D645D`, subtle tint `#F0FDFA`
  - Dark mode: `#2DD4BF` (`--primary`), hover `#14B8A6`, subtle tint `rgba(45, 212, 191, 0.12)`
- **Neutral Surfaces:**
  - Light mode: Warm Paper `#FAFAF9` (`--background`), Card `#FFFFFF` (`--card`), Muted `#F4F4F2` (`--muted`), Border `#E6E5E1` (`--border`), Ink `#18181B` (`--foreground`)
  - Dark mode: Obsidian `#0E1114` (`--background`), Surface `#151A1F` (`--card`), Elevated `#1C2229` (`--muted`), Border `#262E37` (`--border`), Ink `#F4F4F5` (`--foreground`)
- **Typography Pairing:**
  - Display / Headings: `Bricolage Grotesque`
  - Body / UI: `DM Sans`
  - Monospace (IDs, versions, deadlines, timestamps): `JetBrains Mono`
- **Corner Radius Scale:** `--radius: 0.5rem` (8px cards/modals/panels, 6px inputs/buttons, `9999px` status badges)
- **Elevation Scale:** Hairline `1px` borders paired with subtle 3-tier shadows (`xs`, `sm`, `md`) in light mode and crisp border luminance in dark mode.
- **6 Task / Content Lifecycle Statuses (Color + Icon):**
  1. `draft` — Neutral Slate + `FileEdit`
  2. `in_progress` — Cobalt Blue + `Paintbrush`
  3. `ready_for_review` — Amber Gold + `Eye`
  4. `revision_required` — Coral Rose + `RotateCcw`
  5. `approved` — Emerald Green + `CheckCircle2`
  6. `published` — Verdigris Teal + `Send`

---

## 4. Roles & Navigation Matrix
| Route / Area | Admin | Design Team | Media Team | Management/Reviewer |
|---|---|---|---|---|
| Dashboard (`/`) | Full | Full | Full (media focus) | Full (review focus) |
| Calendar (`/calendar`) | Full (create/edit) | View + task links | View approved/upcoming | View + review links |
| Events (`/events`, `/events/:id`) | Full (create/edit) | View + upload | View approved/ready | View + review |
| Design Tasks (`/tasks`) | Full (create/assign/edit) | Assigned tasks + status/upload | Hidden (or read-only if needed) | View + feedback |
| Content Library / Approvals (`/approvals`) | Full | View submissions + reply | View approved assets | Review + approve/request changes |
| Media Handoff (`/media`) | Full | Hidden | Full (record publication) | View |
| Recent Activity (`/activity`) | Full | Hidden | Hidden | Hidden |
| Notifications (`/notifications`) | Full | Full | Full | Full |
| Team Management (`/team`) | Full | Hidden | Hidden | Hidden |
| Settings (`/settings`) | Profile + Org settings | Profile | Profile | Profile |

---

## 5. Folder Architecture (`frontend/src/`)
```
frontend/
├── src/
│   ├── components/
│   │   ├── ui/              # shadcn/ui primitives (Button, Card, Badge, Dialog, Sheet, etc.)
│   │   ├── shared/          # StatusBadge, PageHeader, StateViews (Loading/Empty/Error), MotionWrappers
│   │   ├── calendar/        # EventCalendar (react-big-calendar restyled), EventSidePanel, EventFormModal
│   │   ├── designs/         # DesignUploadDialog, VersionHistoryList, FeedbackThread
│   │   └── media/           # RecordPublicationDialog
│   ├── layouts/             # AppShell (collapsible sidebar, mobile drawer, top bar, search, role nav)
│   ├── pages/               # Dashboard, Calendar, Events, EventDetail, DesignTasks, Approvals, MediaHandoff, Notifications, TeamManagement, Settings, Login
│   ├── hooks/               # useAuth, useRole, useTheme, useReducedMotion, plus TanStack Query hooks per resource
│   ├── services/            # Typed API clients (auth, users, events, tasks, designs, approvals, media, analytics, notifications) with USE_MOCK flag
│   ├── lib/                 # apiClient (credentials: 'include'), utils (cn), date helpers, status config
│   └── types/               # Strict TypeScript domain models & API DTOs
└── package.json
```

---

## 6. Decisions Log
- **2026-11-26:** Confirmed `httpOnly` cookie session model (`credentials: 'include'`, no JS-accessible tokens).
- **2026-11-26:** Confirmed Editorial Verdigris Teal (`#0F766E` / `#2DD4BF`) + warm stone neutrals + `Space Grotesk` / `Inter` / `JetBrains Mono`.
- **2026-11-26:** Confirmed installing Node.js LTS locally to run full `npm install`, `tsc`, and `vite build` verification.
- **2026-11-26:** Refined UX/color grading (warm-sage alabaster light surface, deep obsidian-teal dark surface, top-bar `+ Create` menu for Event/Task/Media Asset, decluttered Dashboard/Events/Tasks cards, and `+ Add Asset` flow on Media Handoff).
- **2026-11-26:** Switched palette to Studio Vermilion-Coral (`#DE4E26` light / `#FF7852` dark) with layered Midnight Graphite surfaces (`#13161C` canvas / `#1A1E26` cards) and added `entertainment` event category.
- **2026-12-01:** Moved Recent Activity off the main Dashboard to a dedicated Admin-only sidebar route (`/activity`), replaced Dashboard activity panel with a role-tailored Focus Queue, and added "Assigned to Me" / Event filters on Design Tasks and Publish Status filters on Media Handoff.
