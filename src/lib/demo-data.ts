import type { ProjectItem, TaskItem } from "@/types";

export const DEMO_USER_ID = "demo-orbitflow-user";
export const DEMO_COOKIE_NAME = "orbitflow_demo";
export const DEMO_HEADER_NAME = "x-orbitflow-demo";

function daysFromNow(offsetDays: number, hour = 17): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

export function createDemoProjects(userId = DEMO_USER_ID): ProjectItem[] {
  const now = new Date().toISOString();
  return [
    {
      id: "proj-orbit-v2",
      userId,
      name: "OrbitFlow v2.0 Launch",
      description:
        "Core product release including real-time Kanban sync, executive analytics, and PWA mobile support.",
      color: "#6366f1",
      status: "ACTIVE",
      deadline: daysFromNow(12),
      createdAt: daysFromNow(-14),
      updatedAt: now,
    },
    {
      id: "proj-cloud-infra",
      userId,
      name: "Cloud & Edge Migration",
      description:
        "Migrate regional API gateways to pooled PostgreSQL connections and zero-downtime edge caching.",
      color: "#06b6d4",
      status: "ACTIVE",
      deadline: daysFromNow(18),
      createdAt: daysFromNow(-10),
      updatedAt: now,
    },
    {
      id: "proj-design-sys",
      userId,
      name: "Meridian Design System",
      description:
        "Glassmorphic token library, accessible keyboard navigation, and dark/light theme primitives.",
      color: "#ec4899",
      status: "ACTIVE",
      deadline: daysFromNow(7),
      createdAt: daysFromNow(-20),
      updatedAt: now,
    },
    {
      id: "proj-q4-growth",
      userId,
      name: "Q4 Enterprise Onboarding",
      description:
        "Self-serve workspace templates, CSV exports, and SOC-2 compliance documentation.",
      color: "#10b981",
      status: "ON_HOLD",
      deadline: daysFromNow(30),
      createdAt: daysFromNow(-25),
      updatedAt: now,
    },
  ];
}

export function createDemoTasks(userId = DEMO_USER_ID): TaskItem[] {
  const projects = createDemoProjects(userId);
  const pMap = new Map(projects.map((p) => [p.id, { id: p.id, name: p.name, color: p.color }]));

  return [
    {
      id: "task-1",
      userId,
      projectId: "proj-orbit-v2",
      title: "Finalize Supabase Auth & RLS policies",
      description:
        "Verify JWT and sb_publishable_ key handling, enforce per-user isolation across all REST endpoints.",
      status: "IN_PROGRESS",
      priority: "URGENT",
      dueDate: daysFromNow(0, 18),
      assigneeName: "Alex Rivera",
      tags: ["security", "auth", "backend"],
      position: 0,
      createdAt: daysFromNow(-5),
      updatedAt: daysFromNow(0, 9),
      project: pMap.get("proj-orbit-v2") ?? null,
      subtasks: [
        { id: "sub-1a", taskId: "task-1", title: "Sanitize auth inputs & keys", isCompleted: true },
        { id: "sub-1b", taskId: "task-1", title: "Add userId index to Prisma", isCompleted: true },
        { id: "sub-1c", taskId: "task-1", title: "Test Demo Mode isolation", isCompleted: false },
      ],
    },
    {
      id: "task-2",
      userId,
      projectId: "proj-design-sys",
      title: "Ship glassmorphic Kanban drag-and-drop",
      description:
        "Implement smooth column transitions, keyboard-accessible move buttons, and priority badges.",
      status: "IN_REVIEW",
      priority: "HIGH",
      dueDate: daysFromNow(0, 16),
      assigneeName: "Maya Chen",
      tags: ["ui", "kanban"],
      position: 0,
      createdAt: daysFromNow(-4),
      updatedAt: daysFromNow(0, 10),
      project: pMap.get("proj-design-sys") ?? null,
      subtasks: [
        { id: "sub-2a", taskId: "task-2", title: "HTML5 drag & drop handlers", isCompleted: true },
        { id: "sub-2b", taskId: "task-2", title: "One-click move controls", isCompleted: true },
        { id: "sub-2c", taskId: "task-2", title: "Mobile responsive column scroll", isCompleted: true },
        { id: "sub-2d", taskId: "task-2", title: "QA light mode contrast", isCompleted: false },
      ],
    },
    {
      id: "task-3",
      userId,
      projectId: "proj-cloud-infra",
      title: "Benchmark PgBouncer connection pooling",
      description:
        "Run load tests against pooled DATABASE_URL vs DIRECT_URL during peak webhook bursts.",
      status: "TODO",
      priority: "URGENT",
      dueDate: daysFromNow(-1, 17),
      assigneeName: "Liam Patel",
      tags: ["database", "perf"],
      position: 0,
      createdAt: daysFromNow(-6),
      updatedAt: daysFromNow(-1),
      project: pMap.get("proj-cloud-infra") ?? null,
      subtasks: [
        { id: "sub-3a", taskId: "task-3", title: "Configure 6543 pooler string", isCompleted: true },
        { id: "sub-3b", taskId: "task-3", title: "Capture p99 latency metrics", isCompleted: false },
      ],
    },
    {
      id: "task-4",
      userId,
      projectId: "proj-orbit-v2",
      title: "Configure PWA manifest & custom icons",
      description:
        "Ensure OrbitFlow is installable on iOS and Android with standalone display mode and crisp SVG icons.",
      status: "DONE",
      priority: "MEDIUM",
      dueDate: daysFromNow(-1, 14),
      assigneeName: "Maya Chen",
      tags: ["pwa", "mobile"],
      position: 0,
      createdAt: daysFromNow(-7),
      updatedAt: daysFromNow(-1),
      project: pMap.get("proj-orbit-v2") ?? null,
      subtasks: [
        { id: "sub-4a", taskId: "task-4", title: "Create 192px & 512px icons", isCompleted: true },
        { id: "sub-4b", taskId: "task-4", title: "Link manifest.json in layout", isCompleted: true },
      ],
    },
    {
      id: "task-5",
      userId,
      projectId: "proj-orbit-v2",
      title: "Build Recharts sprint velocity analytics",
      description:
        "Add interactive Task Status Distribution donut chart and 7-day Completion Velocity area chart.",
      status: "IN_PROGRESS",
      priority: "HIGH",
      dueDate: daysFromNow(1, 17),
      assigneeName: "Elena Vance",
      tags: ["analytics", "charts"],
      position: 1,
      createdAt: daysFromNow(-3),
      updatedAt: daysFromNow(0, 11),
      project: pMap.get("proj-orbit-v2") ?? null,
      subtasks: [
        { id: "sub-5a", taskId: "task-5", title: "Status distribution chart", isCompleted: true },
        { id: "sub-5b", taskId: "task-5", title: "Weekly velocity tooltip styling", isCompleted: false },
      ],
    },
    {
      id: "task-6",
      userId,
      projectId: "proj-q4-growth",
      title: "Add CSV export for Schedule & List view",
      description:
        "Allow project leads to export filtered tasks with priority, status, due date, and project columns.",
      status: "DONE",
      priority: "LOW",
      dueDate: daysFromNow(-2, 17),
      assigneeName: "Alex Rivera",
      tags: ["export", "enterprise"],
      position: 1,
      createdAt: daysFromNow(-8),
      updatedAt: daysFromNow(-2),
      project: pMap.get("proj-q4-growth") ?? null,
      subtasks: [],
    },
    {
      id: "task-7",
      userId,
      projectId: "proj-cloud-infra",
      title: "Set up automated Vercel preview deploys",
      description:
        "Verify environment variables and Prisma generate postinstall hook for zero-error CI builds.",
      status: "TODO",
      priority: "MEDIUM",
      dueDate: daysFromNow(2, 17),
      assigneeName: "Liam Patel",
      tags: ["devops", "vercel"],
      position: 1,
      createdAt: daysFromNow(-2),
      updatedAt: daysFromNow(-1),
      project: pMap.get("proj-cloud-infra") ?? null,
      subtasks: [
        { id: "sub-7a", taskId: "task-7", title: "Document .env.example keys", isCompleted: true },
        { id: "sub-7b", taskId: "task-7", title: "Run production build check", isCompleted: false },
      ],
    },
    {
      id: "task-8",
      userId,
      projectId: "proj-design-sys",
      title: "Audit My Day Focus view typography",
      description:
        "Refine spacing, deadline countdown pills, and quick-complete animations in Focus mode.",
      status: "DONE",
      priority: "HIGH",
      dueDate: daysFromNow(0, 12),
      assigneeName: "Maya Chen",
      tags: ["design", "focus"],
      position: 2,
      createdAt: daysFromNow(-4),
      updatedAt: daysFromNow(0, 8),
      project: pMap.get("proj-design-sys") ?? null,
      subtasks: [
        { id: "sub-8a", taskId: "task-8", title: "Test high-contrast badges", isCompleted: true },
      ],
    },
    {
      id: "task-9",
      userId,
      projectId: "proj-orbit-v2",
      title: "Prepare launch changelog & onboarding tour",
      description:
        "Draft release notes highlighting Instant Demo Mode, Kanban board, and deadline alerts.",
      status: "TODO",
      priority: "LOW",
      dueDate: daysFromNow(5, 17),
      assigneeName: "Elena Vance",
      tags: ["docs", "launch"],
      position: 2,
      createdAt: daysFromNow(-1),
      updatedAt: daysFromNow(-1),
      project: pMap.get("proj-orbit-v2") ?? null,
      subtasks: [],
    },
  ];
}
