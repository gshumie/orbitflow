import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { TaskPriority, TaskStatus } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatShortDate(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return "No date";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "Invalid date";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function getDueCountdown(
  dueDateInput: string | null | undefined,
  status?: TaskStatus
): {
  label: string;
  isOverdue: boolean;
  isDueToday: boolean;
  isUrgentWindow: boolean;
} {
  if (!dueDateInput) {
    return { label: "No due date", isOverdue: false, isDueToday: false, isUrgentWindow: false };
  }
  const due = new Date(dueDateInput);
  if (Number.isNaN(due.getTime())) {
    return { label: "Invalid", isOverdue: false, isDueToday: false, isUrgentWindow: false };
  }

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfDue = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  const diffDays = Math.round(
    (startOfDue.getTime() - startOfToday.getTime()) / (1000 * 60 * 60 * 24)
  );

  const isDone = status === "DONE";

  if (diffDays < 0) {
    return {
      label: `${Math.abs(diffDays)}d overdue`,
      isOverdue: !isDone,
      isDueToday: false,
      isUrgentWindow: !isDone,
    };
  }
  if (diffDays === 0) {
    return {
      label: "Due today",
      isOverdue: false,
      isDueToday: !isDone,
      isUrgentWindow: !isDone,
    };
  }
  if (diffDays === 1) {
    return {
      label: "Tomorrow",
      isOverdue: false,
      isDueToday: false,
      isUrgentWindow: !isDone,
    };
  }
  if (diffDays === 2) {
    return {
      label: "In 2 days",
      isOverdue: false,
      isDueToday: false,
      isUrgentWindow: !isDone,
    };
  }
  return {
    label: formatShortDate(due),
    isOverdue: false,
    isDueToday: false,
    isUrgentWindow: false,
  };
}

export const PRIORITY_ORDER: Record<TaskPriority, number> = {
  URGENT: 0,
  HIGH: 1,
  MEDIUM: 2,
  LOW: 3,
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  IN_REVIEW: "In Review",
  DONE: "Done",
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
};
