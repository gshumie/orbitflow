"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Flame,
  FolderKanban,
  Kanban,
  LayoutDashboard,
  ListTodo,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { AuthModal } from "@/components/AuthModal";
import { DashboardView } from "@/components/DashboardView";
import { FocusDayView } from "@/components/FocusDayView";
import { KanbanBoardView } from "@/components/KanbanBoardView";
import { ListScheduleView } from "@/components/ListScheduleView";
import { ProjectModal } from "@/components/ProjectModal";
import { ProjectsView } from "@/components/ProjectsView";
import { TaskModal } from "@/components/TaskModal";
import {
  createDemoProjects,
  createDemoTasks,
  DEMO_HEADER_NAME,
} from "@/lib/demo-data";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import type {
  ProjectItem,
  ProjectStatus,
  SubtaskItem,
  TaskItem,
  TaskPriority,
  TaskStatus,
  WorkspaceTab,
} from "@/types";

const DEMO_STORAGE_KEY = "orbitflow_demo_state_v1";

const NAV_ITEMS: {
  id: WorkspaceTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "kanban", label: "Kanban Board", icon: Kanban },
  { id: "list", label: "All Tasks & Schedule", icon: ListTodo },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "focus", label: "My Day (Focus)", icon: Flame },
];

export function OrbitFlowApp() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Auth & Demo state
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isDemo, setIsDemo] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Data state
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [defaultTaskStatus, setDefaultTaskStatus] =
    useState<TaskStatus>("TODO");

  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(
    null
  );

  // Theme initialization
  useEffect(() => {
    const saved = localStorage.getItem("orbitflow_theme");
    const dark = saved !== "light";
    document.documentElement.classList.toggle("dark", dark);
    if (!dark) {
      queueMicrotask(() => setIsDark(false));
    }
  }, []);

  function toggleTheme() {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("orbitflow_theme", next ? "dark" : "light");
  }

  const buildHeaders = useCallback(
    (demoMode: boolean, token: string | null): HeadersInit => {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (demoMode) {
        headers[DEMO_HEADER_NAME] = "1";
      } else if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      return headers;
    },
    []
  );

  const persistDemoLocal = useCallback(
    (nextProjects: ProjectItem[], nextTasks: TaskItem[]) => {
      try {
        localStorage.setItem(
          DEMO_STORAGE_KEY,
          JSON.stringify({ projects: nextProjects, tasks: nextTasks })
        );
      } catch {
        // Ignore storage quota errors
      }
    },
    []
  );

  const loadWorkspaceData = useCallback(
    async (demoMode: boolean, token: string | null) => {
      try {
        if (demoMode) {
          const cached = localStorage.getItem(DEMO_STORAGE_KEY);
          if (cached) {
            const parsed = JSON.parse(cached) as {
              projects: ProjectItem[];
              tasks: TaskItem[];
            };
            if (Array.isArray(parsed.projects) && Array.isArray(parsed.tasks)) {
              setProjects(parsed.projects);
              setTasks(parsed.tasks);
              setLoading(false);
              return;
            }
          }
        }

        const headers = buildHeaders(demoMode, token);
        const [projRes, taskRes] = await Promise.all([
          fetch("/api/projects", { headers }),
          fetch("/api/tasks", { headers }),
        ]);

        if (projRes.ok && taskRes.ok) {
          const projData = (await projRes.json()) as { projects: ProjectItem[] };
          const taskData = (await taskRes.json()) as { tasks: TaskItem[] };
          setProjects(projData.projects);
          setTasks(taskData.tasks);
          if (demoMode) {
            persistDemoLocal(projData.projects, taskData.tasks);
          }
        } else if (demoMode) {
          const fallbackProjects = createDemoProjects();
          const fallbackTasks = createDemoTasks();
          setProjects(fallbackProjects);
          setTasks(fallbackTasks);
          persistDemoLocal(fallbackProjects, fallbackTasks);
        }
      } catch {
        if (demoMode) {
          setProjects(createDemoProjects());
          setTasks(createDemoTasks());
        }
      } finally {
        setLoading(false);
      }
    },
    [buildHeaders, persistDemoLocal]
  );

  const syncAuthSession = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setIsDemo(true);
      setUserEmail(null);
      setAccessToken(null);
      await loadWorkspaceData(true, null);
      return;
    }

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (session?.user) {
      setIsDemo(false);
      setUserEmail(session.user.email ?? "Signed in");
      setAccessToken(session.access_token);
      await loadWorkspaceData(false, session.access_token);
    } else {
      setIsDemo(true);
      setUserEmail(null);
      setAccessToken(null);
      await loadWorkspaceData(true, null);
    }
  }, [loadWorkspaceData]);

  useEffect(() => {
    let active = true;
    const init = async () => {
      await Promise.resolve();
      if (active) {
        await syncAuthSession();
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, [syncAuthSession]);

  async function handleSignOut() {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setIsDemo(true);
    setUserEmail(null);
    setAccessToken(null);
    await loadWorkspaceData(true, null);
  }

  // Task CRUD
  async function handleSaveTask(payload: {
    id?: string;
    title: string;
    description: string | null;
    projectId: string | null;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: string | null;
    assigneeName: string | null;
    tags: string[];
    newSubtasks?: { title: string; isCompleted: boolean }[];
  }) {
    const headers = buildHeaders(isDemo, accessToken);

    if (payload.id) {
      const res = await fetch(`/api/tasks/${payload.id}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const { task } = (await res.json()) as { task: TaskItem };
        const nextTasks = tasks.map((t) => (t.id === task.id ? task : t));
        setTasks(nextTasks);
        if (isDemo) persistDemoLocal(projects, nextTasks);
        return;
      }
      // Fallback local update in demo mode
      if (isDemo) {
        const proj = projects.find((p) => p.id === payload.projectId);
        const nextTasks = tasks.map((t) =>
          t.id === payload.id
            ? {
                ...t,
                ...payload,
                project: proj
                  ? { id: proj.id, name: proj.name, color: proj.color }
                  : null,
                updatedAt: new Date().toISOString(),
              }
            : t
        );
        setTasks(nextTasks);
        persistDemoLocal(projects, nextTasks);
      }
      return;
    }

    const res = await fetch("/api/tasks", {
      method: "POST",
      headers,
      body: JSON.stringify({
        ...payload,
        subtasks: payload.newSubtasks ?? [],
      }),
    });
    if (res.ok) {
      const { task } = (await res.json()) as { task: TaskItem };
      const nextTasks = [task, ...tasks];
      setTasks(nextTasks);
      if (isDemo) persistDemoLocal(projects, nextTasks);
    }
  }

  async function handleMoveOrStatusChange(taskId: string, status: TaskStatus) {
    const prevTasks = tasks;
    const optimistic = tasks.map((t) =>
      t.id === taskId
        ? { ...t, status, updatedAt: new Date().toISOString() }
        : t
    );
    setTasks(optimistic);
    if (isDemo) persistDemoLocal(projects, optimistic);

    const res = await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: buildHeaders(isDemo, accessToken),
      body: JSON.stringify({ status }),
    });
    if (!res.ok && !isDemo) {
      setTasks(prevTasks);
    }
  }

  async function handleDeleteTask(taskId: string) {
    const nextTasks = tasks.filter((t) => t.id !== taskId);
    setTasks(nextTasks);
    if (isDemo) persistDemoLocal(projects, nextTasks);

    await fetch(`/api/tasks/${taskId}`, {
      method: "DELETE",
      headers: buildHeaders(isDemo, accessToken),
    });
  }

  // Subtask CRUD
  async function handleToggleSubtask(subtask: SubtaskItem) {
    const nextCompleted = !subtask.isCompleted;
    const nextTasks = tasks.map((t) =>
      t.id === subtask.taskId
        ? {
            ...t,
            subtasks: t.subtasks.map((s) =>
              s.id === subtask.id ? { ...s, isCompleted: nextCompleted } : s
            ),
          }
        : t
    );
    setTasks(nextTasks);
    setEditingTask((prev) =>
      prev && prev.id === subtask.taskId
        ? nextTasks.find((t) => t.id === prev.id) ?? prev
        : prev
    );
    if (isDemo) persistDemoLocal(projects, nextTasks);

    await fetch("/api/subtasks", {
      method: "PATCH",
      headers: buildHeaders(isDemo, accessToken),
      body: JSON.stringify({ id: subtask.id, isCompleted: nextCompleted }),
    });
  }

  async function handleAddSubtask(taskId: string, title: string) {
    const res = await fetch("/api/subtasks", {
      method: "POST",
      headers: buildHeaders(isDemo, accessToken),
      body: JSON.stringify({ taskId, title }),
    });
    const newSub: SubtaskItem = res.ok
      ? ((await res.json()) as { subtask: SubtaskItem }).subtask
      : {
          id: `sub-${Date.now()}`,
          taskId,
          title,
          isCompleted: false,
        };

    const nextTasks = tasks.map((t) =>
      t.id === taskId ? { ...t, subtasks: [...t.subtasks, newSub] } : t
    );
    setTasks(nextTasks);
    setEditingTask((prev) =>
      prev && prev.id === taskId
        ? nextTasks.find((t) => t.id === prev.id) ?? prev
        : prev
    );
    if (isDemo) persistDemoLocal(projects, nextTasks);
  }

  async function handleDeleteSubtask(subtaskId: string) {
    const nextTasks = tasks.map((t) => ({
      ...t,
      subtasks: t.subtasks.filter((s) => s.id !== subtaskId),
    }));
    setTasks(nextTasks);
    setEditingTask((prev) =>
      prev ? nextTasks.find((t) => t.id === prev.id) ?? prev : null
    );
    if (isDemo) persistDemoLocal(projects, nextTasks);

    await fetch(`/api/subtasks?id=${encodeURIComponent(subtaskId)}`, {
      method: "DELETE",
      headers: buildHeaders(isDemo, accessToken),
    });
  }

  // Project CRUD
  async function handleSaveProject(payload: {
    id?: string;
    name: string;
    description: string | null;
    color: string;
    status: ProjectStatus;
    deadline: string | null;
  }) {
    const headers = buildHeaders(isDemo, accessToken);
    if (payload.id) {
      const res = await fetch("/api/projects", {
        method: "PATCH",
        headers,
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const { project } = (await res.json()) as { project: ProjectItem };
        const nextProjects = projects.map((p) =>
          p.id === project.id ? project : p
        );
        const nextTasks = tasks.map((t) =>
          t.projectId === project.id
            ? {
                ...t,
                project: {
                  id: project.id,
                  name: project.name,
                  color: project.color,
                },
              }
            : t
        );
        setProjects(nextProjects);
        setTasks(nextTasks);
        if (isDemo) persistDemoLocal(nextProjects, nextTasks);
      }
      return;
    }

    const res = await fetch("/api/projects", {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const { project } = (await res.json()) as { project: ProjectItem };
      const nextProjects = [project, ...projects];
      setProjects(nextProjects);
      if (isDemo) persistDemoLocal(nextProjects, tasks);
    }
  }

  async function handleDeleteProject(projectId: string) {
    const nextProjects = projects.filter((p) => p.id !== projectId);
    const nextTasks = tasks.map((t) =>
      t.projectId === projectId ? { ...t, projectId: null, project: null } : t
    );
    setProjects(nextProjects);
    setTasks(nextTasks);
    if (isDemo) persistDemoLocal(nextProjects, nextTasks);

    await fetch(`/api/projects?id=${encodeURIComponent(projectId)}`, {
      method: "DELETE",
      headers: buildHeaders(isDemo, accessToken),
    });
  }

  const globallyFilteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return tasks;
    return tasks.filter((t) =>
      `${t.title} ${t.description ?? ""} ${t.project?.name ?? ""} ${
        t.assigneeName ?? ""
      }`
        .toLowerCase()
        .includes(q)
    );
  }, [tasks, searchQuery]);

  return (
    <div className="flex min-h-screen flex-1">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "glass-panel fixed inset-y-0 left-0 z-40 flex w-64 flex-col justify-between p-4 transition-transform duration-200 lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div>
          {/* Brand */}
          <div className="flex items-center justify-between px-2 py-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-white shadow-lg shadow-indigo-500/30">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <span className="block text-base font-bold tracking-tight">
                  OrbitFlow
                </span>
                <span className="block text-[10px] font-medium uppercase tracking-widest text-slate-400">
                  Workspace
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1 text-slate-400 lg:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Nav Links */}
          <nav className="mt-6 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                    active
                      ? "bg-indigo-600/90 text-white shadow-md shadow-indigo-500/20"
                      : "text-slate-400 hover:bg-slate-500/10 hover:text-slate-100"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Account / Demo Status */}
        <div className="space-y-3 border-t border-slate-500/20 pt-4">
          <div className="rounded-xl border border-slate-500/20 bg-slate-900/35 p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {isDemo ? "Instant Demo Mode" : "Authenticated"}
              </span>
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  isDemo ? "bg-cyan-400" : "bg-emerald-400"
                )}
              />
            </div>
            <p className="mt-1 truncate text-xs text-slate-300">
              {isDemo ? "Sample workspace active" : userEmail}
            </p>
            {isDemo ? (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-500/20 py-1.5 text-xs font-medium text-indigo-300 transition hover:bg-indigo-500/30"
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign In / Sync
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-500/20 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-slate-500/30"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="glass-panel sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-x-0 border-t-0 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="rounded-xl border border-slate-500/25 p-2 text-slate-400 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-base font-semibold tracking-tight sm:text-lg">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
              </h1>
            </div>
          </div>

          <div className="flex flex-1 items-center justify-end gap-2 sm:gap-3">
            <div className="relative hidden w-full max-w-xs sm:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks or projects..."
                className="w-full rounded-xl border border-slate-500/25 bg-slate-900/35 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="rounded-xl border border-slate-500/25 p-2 text-slate-400 transition hover:bg-slate-500/15 hover:text-slate-100"
            >
              {isDark ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingProject(null);
                setProjectModalOpen(true);
              }}
              className="hidden items-center gap-1.5 rounded-xl border border-slate-500/25 px-3 py-2 text-xs font-medium transition hover:bg-slate-500/15 sm:inline-flex"
            >
              <Plus className="h-3.5 w-3.5" />
              Project
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingTask(null);
                setDefaultTaskStatus("TODO");
                setTaskModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-500"
            >
              <Plus className="h-3.5 w-3.5" />
              New Task
            </button>
          </div>
        </header>

        {/* Workspace Body */}
        <main className="flex-1 p-4 sm:p-6">
          {loading ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-400">
              Loading OrbitFlow workspace...
            </div>
          ) : (
            <>
              {activeTab === "dashboard" && (
                <DashboardView
                  projects={projects}
                  tasks={globallyFilteredTasks}
                  onOpenTask={(t) => {
                    setEditingTask(t);
                    setTaskModalOpen(true);
                  }}
                  onNavigate={setActiveTab}
                />
              )}

              {activeTab === "kanban" && (
                <KanbanBoardView
                  tasks={globallyFilteredTasks}
                  onMoveTask={handleMoveOrStatusChange}
                  onOpenTask={(t) => {
                    setEditingTask(t);
                    setTaskModalOpen(true);
                  }}
                  onCreateTaskInColumn={(status) => {
                    setEditingTask(null);
                    setDefaultTaskStatus(status);
                    setTaskModalOpen(true);
                  }}
                />
              )}

              {activeTab === "list" && (
                <ListScheduleView
                  tasks={globallyFilteredTasks}
                  projects={projects}
                  onOpenTask={(t) => {
                    setEditingTask(t);
                    setTaskModalOpen(true);
                  }}
                  onStatusChange={handleMoveOrStatusChange}
                />
              )}

              {activeTab === "projects" && (
                <ProjectsView
                  projects={projects}
                  tasks={tasks}
                  onCreateProject={() => {
                    setEditingProject(null);
                    setProjectModalOpen(true);
                  }}
                  onEditProject={(p) => {
                    setEditingProject(p);
                    setProjectModalOpen(true);
                  }}
                />
              )}

              {activeTab === "focus" && (
                <FocusDayView
                  tasks={globallyFilteredTasks}
                  onOpenTask={(t) => {
                    setEditingTask(t);
                    setTaskModalOpen(true);
                  }}
                  onStatusChange={handleMoveOrStatusChange}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Modals */}
      <TaskModal
        key={
          editingTask?.id ??
          (taskModalOpen ? `new-${defaultTaskStatus}` : "task-closed")
        }
        isOpen={taskModalOpen}
        task={editingTask}
        defaultStatus={defaultTaskStatus}
        projects={projects}
        onClose={() => setTaskModalOpen(false)}
        onSave={handleSaveTask}
        onDelete={handleDeleteTask}
        onToggleSubtask={handleToggleSubtask}
        onAddSubtask={handleAddSubtask}
        onDeleteSubtask={handleDeleteSubtask}
      />

      <ProjectModal
        key={
          editingProject?.id ??
          (projectModalOpen ? "new-project" : "project-closed")
        }
        isOpen={projectModalOpen}
        project={editingProject}
        onClose={() => setProjectModalOpen(false)}
        onSave={handleSaveProject}
        onDelete={handleDeleteProject}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={() => void syncAuthSession()}
        onEnterDemo={() => {
          setIsDemo(true);
          void loadWorkspaceData(true, null);
        }}
      />
    </div>
  );
}
