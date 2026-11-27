# OrbitFlow — Task & Project Management Workspace

A modern, production-ready, full-stack **Task & Project Management Dashboard** built with Next.js 16 (App Router), TypeScript, Tailwind CSS, Prisma ORM, Supabase PostgreSQL & Auth, and Recharts. Designed with a glassmorphic dark-mode-first interface (with light/dark theme toggle), instant Demo Mode, and installable mobile PWA support.

**Live Demo:** [https://orbitflow-gray.vercel.app](https://orbitflow-gray.vercel.app)

---

## Screenshots

### Executive Dashboard Overview
![OrbitFlow Executive Dashboard](public/screenshots/dashboard.png)

### Interactive Kanban Board
![OrbitFlow Kanban Board](public/screenshots/kanban.png)

---

## Key Features

- **Executive Dashboard Overview**:
  - Real-time KPI cards: Active Projects, Tasks Due Today / Overdue, In-Progress & Review Tasks, and Weekly Completion Rate (%).
  - Smart Priority & 48-Hour Deadline Alerts banner highlighting overdue and upcoming tasks.
  - Interactive **Recharts** analytics: Weekly Task Completion Velocity (area chart) and Task Status Distribution (donut chart).
- **Interactive 4-Column Kanban Board**:
  - Columns for `To Do`, `In Progress`, `In Review`, and `Done`.
  - HTML5 drag-and-drop plus one-click move controls, priority badges, due-date countdown chips, project color tags, and subtask progress indicators (`2/4`).
- **All Tasks & Schedule View**:
  - Searchable, filterable (by status, priority, project), and sortable (by due date, priority, project) table with inline status toggles and one-click **CSV Export**.
- **Projects & Milestones**:
  - Create, edit, and delete projects with custom accent colors, target deadlines, and live task completion progress bars.
- **My Day (Focus) Filter**:
  - Curated focus view surfacing only tasks due today, overdue, or marked `URGENT` / `HIGH` priority.
- **Supabase Auth + Instant Demo Mode**:
  - Email/Password sign-up and sign-in with input sanitization (supports both `eyJ...` JWTs and `sb_publishable_...` keys).
  - Zero-friction **Instant Demo Mode** pre-populated with realistic sample projects, tasks, and checklists so visitors can explore immediately without registering.
- **Mobile PWA Ready**:
  - Includes `manifest.json` and custom SVG app icons (`192x192` & `512x512`) for standalone installation.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **Styling**: Tailwind CSS v4 (glassmorphic dark/light theme)
- **Database & ORM**: PostgreSQL (Supabase) + Prisma ORM (`DATABASE_URL` pooled & `DIRECT_URL` direct)
- **Authentication**: Supabase Auth (`@supabase/ssr`, `@supabase/supabase-js`)
- **Charts & Icons**: Recharts & Lucide React
- **Deployment**: Vercel

---

## Architecture

```text
src/
├── app/
│   ├── api/
│   │   ├── health/route.ts       # DB & Supabase connectivity health check
│   │   ├── projects/route.ts     # Project CRUD scoped by userId
│   │   ├── tasks/route.ts        # Task list & creation scoped by userId
│   │   ├── tasks/[id]/route.ts   # Task fetch, update, delete scoped by userId
│   │   └── subtasks/route.ts     # Subtask checklist CRUD
│   ├── globals.css               # Glassmorphic theme tokens & backdrop
│   ├── layout.tsx                # Root layout & PWA metadata
│   └── page.tsx                  # Workspace entry point
├── components/
│   ├── OrbitFlowApp.tsx          # Main workspace shell, sidebar, theme & state
│   ├── DashboardView.tsx         # KPIs, deadline alerts, Recharts analytics
│   ├── KanbanBoardView.tsx       # 4-column drag-and-drop Kanban board
│   ├── ListScheduleView.tsx      # Filterable table + CSV export
│   ├── ProjectsView.tsx          # Project cards & progress bars
│   ├── FocusDayView.tsx          # My Day (Focus) view
│   ├── TaskModal.tsx             # Task & subtask checklist editor
│   ├── ProjectModal.tsx          # Project editor modal
│   └── AuthModal.tsx             # Supabase Auth + Instant Demo modal
└── lib/
    ├── auth.ts                   # Server-side Supabase & Demo session resolver
    ├── prisma.ts                 # Singleton Prisma client
    ├── supabase.ts               # Sanitized Supabase browser client
    ├── demo-data.ts              # Sample workspace seed data
    └── demo-store.ts             # In-memory demo fallback store
```

---

## Local Setup

1. **Clone & install dependencies**:
   ```bash
   git clone https://github.com/gshumie/orbitflow.git
   cd orbitflow
   npm install
   ```

2. **Configure environment variables** (optional for Instant Demo Mode; required for PostgreSQL & Supabase Auth):
   ```bash
   cp .env.example .env
   ```
   Fill in `DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

3. **Push Prisma schema & generate client**:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.
