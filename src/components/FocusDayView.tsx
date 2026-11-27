"use client";

import { useMemo } from "react";
import { CheckCircle2, Circle, Flame, Sparkles } from "lucide-react";
import { DueDateChip, PriorityBadge } from "@/components/PriorityBadge";
import { cn, getDueCountdown, PRIORITY_ORDER } from "@/lib/utils";
import type { TaskItem, TaskStatus } from "@/types";

interface FocusDayViewProps {
  tasks: TaskItem[];
  onOpenTask: (task: TaskItem) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => Promise<void>;
}

export function FocusDayView({
  tasks,
  onOpenTask,
  onStatusChange,
}: FocusDayViewProps) {
  const focusTasks = useMemo(() => {
    return tasks
      .filter((t) => {
        const countdown = getDueCountdown(t.dueDate, t.status);
        const isHighImpact = t.priority === "URGENT" || t.priority === "HIGH";
        const isDueNow = countdown.isDueToday || countdown.isOverdue;
        return isHighImpact || isDueNow;
      })
      .sort((a, b) => {
        if (a.status === "DONE" && b.status !== "DONE") return 1;
        if (a.status !== "DONE" && b.status === "DONE") return -1;
        return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      });
  }, [tasks]);

  const remaining = focusTasks.filter((t) => t.status !== "DONE").length;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="glass-card rounded-2xl border-indigo-500/30 bg-gradient-to-r from-indigo-500/15 via-cyan-500/10 to-transparent p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-xs font-medium text-indigo-300">
              <Flame className="h-3.5 w-3.5 text-amber-400" />
              My Day Focus
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight">
              High-Priority & Due Today
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Curated view of overdue items, tasks due today, and Urgent/High
              priority deliverables.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-500/20 bg-slate-950/40 px-4 py-3 text-center">
            <div className="text-2xl font-bold text-indigo-400">{remaining}</div>
            <div className="text-[11px] text-slate-400">Remaining Today</div>
          </div>
        </div>
      </div>

      {focusTasks.length === 0 ? (
        <div className="glass-card flex flex-col items-center justify-center rounded-2xl p-12 text-center">
          <Sparkles className="h-10 w-10 text-emerald-400" />
          <h3 className="mt-3 text-base font-semibold">All caught up!</h3>
          <p className="mt-1 text-xs text-slate-400">
            No urgent, high-priority, or due-today tasks left on your plate.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {focusTasks.map((task) => {
            const isDone = task.status === "DONE";
            return (
              <div
                key={task.id}
                className={cn(
                  "glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 transition hover:border-indigo-500/40",
                  isDone && "opacity-65"
                )}
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      void onStatusChange(task.id, isDone ? "TODO" : "DONE")
                    }
                    aria-label={`Toggle ${task.title}`}
                    className="mt-0.5 text-slate-400 hover:text-emerald-400"
                  >
                    {isDone ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenTask(task)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <h4
                      className={cn(
                        "text-sm font-semibold",
                        isDone && "line-through text-slate-400"
                      )}
                    >
                      {task.title}
                    </h4>
                    {task.description && (
                      <p className="mt-1 line-clamp-1 text-xs text-slate-400">
                        {task.description}
                      </p>
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {task.project && (
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                      style={{
                        backgroundColor: `${task.project.color}20`,
                        color: task.project.color,
                      }}
                    >
                      {task.project.name}
                    </span>
                  )}
                  <PriorityBadge priority={task.priority} />
                  <DueDateChip dueDate={task.dueDate} status={task.status} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
