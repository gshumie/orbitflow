export type ProjectStatus = "ACTIVE" | "ON_HOLD" | "COMPLETED";
export type TaskStatus = "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface SubtaskItem {
  id: string;
  taskId: string;
  title: string;
  isCompleted: boolean;
}

export interface ProjectItem {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  color: string;
  status: ProjectStatus;
  deadline: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: {
    tasks: number;
  };
}

export interface TaskItem {
  id: string;
  userId: string;
  projectId: string | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  assigneeName: string | null;
  tags: string[];
  position: number;
  createdAt: string;
  updatedAt: string;
  project?: {
    id: string;
    name: string;
    color: string;
  } | null;
  subtasks: SubtaskItem[];
}

export type WorkspaceTab =
  | "dashboard"
  | "kanban"
  | "list"
  | "projects"
  | "focus";

export interface AuthSession {
  userId: string;
  email: string;
  name?: string;
  isDemo: boolean;
}
