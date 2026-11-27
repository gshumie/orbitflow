"use client";

import { AlertCircle, Clock } from "lucide-react";
import { cn, getDueCountdown, PRIORITY_LABELS, STATUS_LABELS } from "@/lib/utils";
import type { TaskPriority, TaskStatus } from "@/types";

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  URGENT:
    "bg-rose-500/15 text-rose-400 border-rose-500/30 dark:text-rose-300",
  HIGH: "bg-amber-500/15 text-amber-500 border-amber-500/30 dark:text-amber-300",
  MEDIUM:
    "bg-indigo-500/15 text-indigo-500 border-indigo-500/30 dark:text-indigo-300",
  LOW: "bg-slate-500/15 text-slate-500 border-slate-500/25 dark:text-slate-300",
};

const STATUS_STYLES: Record<TaskStatus, string> = {
  TODO: "bg-slate-500/15 text-slate-500 border-slate-500/25 dark:text-slate-300",
  IN_PROGRESS:
    "bg-sky-500/15 text-sky-500 border-sky-500/30 dark:text-sky-300",
  IN_REVIEW:
    "bg-violet-500/15 text-violet-500 border-violet-500/30 dark:text-violet-300",
  DONE: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30 dark:text-emerald-300",
};

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium tracking-wide",
        PRIORITY_STYLES[priority]
      )}
    >
      {priority === "URGENT" && <AlertCircle className="h-3 w-3" />}
      {PRIORITY_LABELS[priority]}
    </span>
  );
}

export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
        STATUS_STYLES[status]
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

export function DueDateChip({
  dueDate,
  status,
}: {
  dueDate: string | null;
  status?: TaskStatus;
}) {
  if (!dueDate) return null;
  const info = getDueCountdown(dueDate, status);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium border",
        info.isOverdue
          ? "bg-rose-500/15 text-rose-400 border-rose-500/30"
          : info.isDueToday
          ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
          : info.isUrgentWindow
          ? "bg-cyan-500/15 text-cyan-400 border-cyan-500/30"
          : "bg-slate-500/10 text-slate-500 dark:text-slate-400 border-slate-500/20"
      )}
    >
      <Clock className="h-3 w-3" />
      {info.label}
    </span>
  );
}
