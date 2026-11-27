"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Circle,
  Download,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { DueDateChip, PriorityBadge } from "@/components/PriorityBadge";
import { cn, PRIORITY_ORDER, STATUS_LABELS } from "@/lib/utils";
import type { ProjectItem, TaskItem, TaskPriority, TaskStatus } from "@/types";

interface ListScheduleViewProps {
  tasks: TaskItem[];
  projects: ProjectItem[];
  onOpenTask: (task: TaskItem) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => Promise<void>;
}

type SortKey = "dueDate" | "priority" | "project";

export function ListScheduleView({
  tasks,
  projects,
  onOpenTask,
  onStatusChange,
}: ListScheduleViewProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "ALL">("ALL");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "ALL">(
    "ALL"
  );
  const [projectFilter, setProjectFilter] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<SortKey>("dueDate");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks
      .filter((t) => {
        if (statusFilter !== "ALL" && t.status !== statusFilter) return false;
        if (priorityFilter !== "ALL" && t.priority !== priorityFilter)
          return false;
        if (projectFilter !== "ALL" && t.projectId !== projectFilter)
          return false;
        if (q) {
          const hay = `${t.title} ${t.description ?? ""} ${
            t.assigneeName ?? ""
          } ${t.tags.join(" ")}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "priority") {
          return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
        }
        if (sortBy === "project") {
          return (a.project?.name ?? "zzz").localeCompare(
            b.project?.name ?? "zzz"
          );
        }
        const aTime = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
        const bTime = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
        return aTime - bTime;
      });
  }, [tasks, query, statusFilter, priorityFilter, projectFilter, sortBy]);

  function handleExportCsv() {
    const headers = [
      "Title",
      "Status",
      "Priority",
      "Project",
      "Due Date",
      "Assignee",
      "Tags",
    ];
    const escapeCell = (val: string) =>
      `"${val.replaceAll('"', '""')}"`;

    const rows = filtered.map((t) =>
      [
        t.title,
        STATUS_LABELS[t.status],
        t.priority,
        t.project?.name ?? "None",
        t.dueDate ? t.dueDate.slice(0, 10) : "",
        t.assigneeName ?? "",
        t.tags.join("; "),
      ]
        .map(escapeCell)
        .join(",")
    );

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `orbitflow-tasks-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      {/* Filter & Sort Toolbar */}
      <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by title, assignee, or tag..."
            className="w-full rounded-xl border border-slate-500/25 bg-slate-900/35 py-2 pl-9 pr-3 text-xs outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as TaskStatus | "ALL")
            }
            className="rounded-xl border border-slate-500/25 bg-slate-900/50 px-2.5 py-2 text-xs outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="IN_REVIEW">In Review</option>
            <option value="DONE">Done</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) =>
              setPriorityFilter(e.target.value as TaskPriority | "ALL")
            }
            className="rounded-xl border border-slate-500/25 bg-slate-900/50 px-2.5 py-2 text-xs outline-none"
          >
            <option value="ALL">All Priorities</option>
            <option value="URGENT">Urgent</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="rounded-xl border border-slate-500/25 bg-slate-900/50 px-2.5 py-2 text-xs outline-none"
          >
            <option value="ALL">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="rounded-xl border border-slate-500/25 bg-slate-900/50 px-2.5 py-2 text-xs outline-none"
          >
            <option value="dueDate">Sort: Due Date</option>
            <option value="priority">Sort: Priority</option>
            <option value="project">Sort: Project</option>
          </select>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/15 px-3 py-2 text-xs font-medium text-indigo-300 transition hover:bg-indigo-500/25"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-500/20 bg-slate-900/35 text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3.5">Task</th>
                <th className="px-4 py-3.5">Project</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Priority</th>
                <th className="px-4 py-3.5">Due Date</th>
                <th className="px-4 py-3.5">Assignee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-500/15">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-sm text-slate-500"
                  >
                    No tasks match your current filters.
                  </td>
                </tr>
              ) : (
                filtered.map((task) => {
                  const isDone = task.status === "DONE";
                  return (
                    <tr
                      key={task.id}
                      className="transition hover:bg-slate-500/5"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              void onStatusChange(
                                task.id,
                                isDone ? "TODO" : "DONE"
                              )
                            }
                            aria-label={`Toggle ${task.title} completion`}
                            className="text-slate-400 hover:text-emerald-400"
                          >
                            {isDone ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                            ) : (
                              <Circle className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenTask(task)}
                            className={cn(
                              "text-left text-sm font-medium hover:text-indigo-400",
                              isDone && "line-through text-slate-400"
                            )}
                          >
                            {task.title}
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {task.project ? (
                          <span
                            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                            style={{
                              backgroundColor: `${task.project.color}20`,
                              color: task.project.color,
                            }}
                          >
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: task.project.color }}
                            />
                            {task.project.name}
                          </span>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={task.status}
                          onChange={(e) =>
                            void onStatusChange(
                              task.id,
                              e.target.value as TaskStatus
                            )
                          }
                          className="rounded-lg border border-slate-500/25 bg-slate-900/50 px-2 py-1 text-[11px] outline-none"
                        >
                          <option value="TODO">To Do</option>
                          <option value="IN_PROGRESS">In Progress</option>
                          <option value="IN_REVIEW">In Review</option>
                          <option value="DONE">Done</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <PriorityBadge priority={task.priority} />
                      </td>
                      <td className="px-4 py-3">
                        <DueDateChip
                          dueDate={task.dueDate}
                          status={task.status}
                        />
                      </td>
                      <td className="px-4 py-3 text-slate-400">
                        {task.assigneeName || "Unassigned"}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
