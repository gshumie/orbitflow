import { createDemoProjects, createDemoTasks } from "@/lib/demo-data";
import type { ProjectItem, SubtaskItem, TaskItem } from "@/types";

interface UserDemoBucket {
  projects: ProjectItem[];
  tasks: TaskItem[];
}

const globalForDemo = globalThis as unknown as {
  orbitflowDemoBuckets?: Map<string, UserDemoBucket>;
};

function getBucket(userId: string): UserDemoBucket {
  if (!globalForDemo.orbitflowDemoBuckets) {
    globalForDemo.orbitflowDemoBuckets = new Map();
  }
  let bucket = globalForDemo.orbitflowDemoBuckets.get(userId);
  if (!bucket) {
    bucket = {
      projects: createDemoProjects(userId),
      tasks: createDemoTasks(userId),
    };
    globalForDemo.orbitflowDemoBuckets.set(userId, bucket);
  }
  return bucket;
}

export const demoStore = {
  listProjects(userId: string): ProjectItem[] {
    const bucket = getBucket(userId);
    return bucket.projects.map((p) => ({
      ...p,
      _count: {
        tasks: bucket.tasks.filter((t) => t.projectId === p.id).length,
      },
    }));
  },

  createProject(
    userId: string,
    data: Pick<ProjectItem, "name" | "description" | "color" | "status" | "deadline">
  ): ProjectItem {
    const bucket = getBucket(userId);
    const now = new Date().toISOString();
    const project: ProjectItem = {
      id: `proj-${Date.now()}`,
      userId,
      name: data.name,
      description: data.description ?? null,
      color: data.color || "#6366f1",
      status: data.status || "ACTIVE",
      deadline: data.deadline ?? null,
      createdAt: now,
      updatedAt: now,
      _count: { tasks: 0 },
    };
    bucket.projects.unshift(project);
    return project;
  },

  updateProject(
    userId: string,
    id: string,
    data: Partial<Pick<ProjectItem, "name" | "description" | "color" | "status" | "deadline">>
  ): ProjectItem | null {
    const bucket = getBucket(userId);
    const idx = bucket.projects.findIndex((p) => p.id === id && p.userId === userId);
    if (idx === -1) return null;
    const updated: ProjectItem = {
      ...bucket.projects[idx],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    bucket.projects[idx] = updated;
    // Sync embedded project ref on tasks
    bucket.tasks = bucket.tasks.map((t) =>
      t.projectId === id
        ? { ...t, project: { id: updated.id, name: updated.name, color: updated.color } }
        : t
    );
    return updated;
  },

  deleteProject(userId: string, id: string): boolean {
    const bucket = getBucket(userId);
    const before = bucket.projects.length;
    bucket.projects = bucket.projects.filter((p) => !(p.id === id && p.userId === userId));
    if (bucket.projects.length === before) return false;
    bucket.tasks = bucket.tasks.map((t) =>
      t.projectId === id ? { ...t, projectId: null, project: null } : t
    );
    return true;
  },

  listTasks(userId: string): TaskItem[] {
    const bucket = getBucket(userId);
    return [...bucket.tasks].sort((a, b) => a.position - b.position);
  },

  createTask(
    userId: string,
    data: {
      title: string;
      description?: string | null;
      projectId?: string | null;
      status?: TaskItem["status"];
      priority?: TaskItem["priority"];
      dueDate?: string | null;
      assigneeName?: string | null;
      tags?: string[];
      position?: number;
      subtasks?: { title: string; isCompleted?: boolean }[];
    }
  ): TaskItem {
    const bucket = getBucket(userId);
    const now = new Date().toISOString();
    const id = `task-${Date.now()}`;
    const proj = data.projectId
      ? bucket.projects.find((p) => p.id === data.projectId && p.userId === userId)
      : undefined;

    const subtasks: SubtaskItem[] = (data.subtasks ?? []).map((s, idx) => ({
      id: `sub-${Date.now()}-${idx}`,
      taskId: id,
      title: s.title,
      isCompleted: Boolean(s.isCompleted),
    }));

    const task: TaskItem = {
      id,
      userId,
      projectId: proj ? proj.id : null,
      title: data.title,
      description: data.description ?? null,
      status: data.status ?? "TODO",
      priority: data.priority ?? "MEDIUM",
      dueDate: data.dueDate ?? null,
      assigneeName: data.assigneeName ?? null,
      tags: data.tags ?? [],
      position: data.position ?? bucket.tasks.length,
      createdAt: now,
      updatedAt: now,
      project: proj ? { id: proj.id, name: proj.name, color: proj.color } : null,
      subtasks,
    };

    bucket.tasks.unshift(task);
    return task;
  },

  updateTask(
    userId: string,
    id: string,
    data: Partial<
      Pick<
        TaskItem,
        | "title"
        | "description"
        | "projectId"
        | "status"
        | "priority"
        | "dueDate"
        | "assigneeName"
        | "tags"
        | "position"
      >
    >
  ): TaskItem | null {
    const bucket = getBucket(userId);
    const idx = bucket.tasks.findIndex((t) => t.id === id && t.userId === userId);
    if (idx === -1) return null;

    const current = bucket.tasks[idx];
    let projectRef = current.project ?? null;
    if (data.projectId !== undefined) {
      if (data.projectId === null) {
        projectRef = null;
      } else {
        const proj = bucket.projects.find(
          (p) => p.id === data.projectId && p.userId === userId
        );
        projectRef = proj ? { id: proj.id, name: proj.name, color: proj.color } : null;
      }
    }

    const updated: TaskItem = {
      ...current,
      ...data,
      project: projectRef,
      updatedAt: new Date().toISOString(),
    };
    bucket.tasks[idx] = updated;
    return updated;
  },

  deleteTask(userId: string, id: string): boolean {
    const bucket = getBucket(userId);
    const before = bucket.tasks.length;
    bucket.tasks = bucket.tasks.filter((t) => !(t.id === id && t.userId === userId));
    return bucket.tasks.length < before;
  },

  createSubtask(userId: string, taskId: string, title: string): SubtaskItem | null {
    const bucket = getBucket(userId);
    const task = bucket.tasks.find((t) => t.id === taskId && t.userId === userId);
    if (!task) return null;
    const sub: SubtaskItem = {
      id: `sub-${Date.now()}`,
      taskId,
      title,
      isCompleted: false,
    };
    task.subtasks.push(sub);
    task.updatedAt = new Date().toISOString();
    return sub;
  },

  updateSubtask(
    userId: string,
    id: string,
    data: { title?: string; isCompleted?: boolean }
  ): SubtaskItem | null {
    const bucket = getBucket(userId);
    for (const task of bucket.tasks) {
      if (task.userId !== userId) continue;
      const sub = task.subtasks.find((s) => s.id === id);
      if (sub) {
        if (data.title !== undefined) sub.title = data.title;
        if (data.isCompleted !== undefined) sub.isCompleted = data.isCompleted;
        task.updatedAt = new Date().toISOString();
        return sub;
      }
    }
    return null;
  },

  deleteSubtask(userId: string, id: string): boolean {
    const bucket = getBucket(userId);
    for (const task of bucket.tasks) {
      if (task.userId !== userId) continue;
      const before = task.subtasks.length;
      task.subtasks = task.subtasks.filter((s) => s.id !== id);
      if (task.subtasks.length < before) {
        task.updatedAt = new Date().toISOString();
        return true;
      }
    }
    return false;
  },
};
