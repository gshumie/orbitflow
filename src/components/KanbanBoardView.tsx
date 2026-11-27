"use client";

import { useState } from "react";
import {
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Plus,
  User,
} from "lucide-react";
import { DueDateChip, PriorityBadge } from "@/components/PriorityBadge";
import { cn, STATUS_LABELS } from "@/lib/utils";
import type { TaskItem, TaskStatus } from "@/types";

const COLUMNS: { status: TaskStatus; accent: string }[] = [
  { status: "TODO", accent: "bg-slate-400" },
  { status: "IN_PROGRESS", accent: "bg-sky-400" },
  { status: "IN_REVIEW", accent: "bg-violet-400" },
  { status: "DONE", accent: "bg-emerald-400" },
];

interface KanbanBoardViewProps {
  tasks: TaskItem[];
  onMoveTask: (taskId: string, newStatus: TaskStatus) => Promise<void>;
  onOpenTask: (task: TaskItem) => void;
  onCreateTaskInColumn: (status: TaskStatus) => void;
}

export function KanbanBoardView({
  tasks,
  onMoveTask,
  onOpenTask,
  onCreateTaskInColumn,
}: KanbanBoardViewProps) {
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<TaskStatus | null>(null);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {COLUMNS.map((col, colIdx) => {
        const colTasks = tasks.filter((t) => t.status === col.status);
        const isOver = dragOverCol === col.status;

        return (
          <div
            key={col.status}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverCol(col.status);
            }}
            onDragLeave={() => setDragOverCol(null)}
            onDrop={async (e) => {
              e.preventDefault();
              setDragOverCol(null);
              const taskId =
                e.dataTransfer.getData("text/plain") || draggedTaskId;
              setDraggedTaskId(null);
              if (taskId) {
                await onMoveTask(taskId, col.status);
              }
            }}
            className={cn(
              "glass-panel flex min-h-[420px] flex-col rounded-2xl p-3.5 transition",
              isOver && "ring-2 ring-indigo-500/60 bg-indigo-500/5"
            )}
          >
            {/* Column Header */}
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className={cn("h-2.5 w-2.5 rounded-full", col.accent)} />
                <h3 className="text-sm font-semibold">
                  {STATUS_LABELS[col.status]}
                </h3>
                <span className="rounded-full bg-slate-500/15 px-2 py-0.5 text-[11px] font-medium text-slate-400">
                  {colTasks.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onCreateTaskInColumn(col.status)}
                aria-label={`Add task to ${STATUS_LABELS[col.status]}`}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-500/15 hover:text-slate-200"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {/* Cards */}
            <div className="flex flex-1 flex-col gap-3">
              {colTasks.length === 0 ? (
                <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-500/25 p-6 text-center text-xs text-slate-500">
                  Drop a task here or click + to add
                </div>
              ) : (
                colTasks.map((task) => {
                  const doneSubs = task.subtasks.filter(
                    (s) => s.isCompleted
                  ).length;
                  const totalSubs = task.subtasks.length;

                  return (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={(e) => {
                        setDraggedTaskId(task.id);
                        e.dataTransfer.setData("text/plain", task.id);
                      }}
                      onDragEnd={() => {
                        setDraggedTaskId(null);
                        setDragOverCol(null);
                      }}
                      className={cn(
                        "glass-card group cursor-grab rounded-xl p-3.5 transition hover:border-indigo-500/40 active:cursor-grabbing",
                        draggedTaskId === task.id && "opacity-50"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <PriorityBadge priority={task.priority} />
                        {task.project && (
                          <span
                            className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-medium"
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
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenTask(task)}
                        className="mt-2.5 block w-full text-left"
                      >
                        <h4 className="text-sm font-medium leading-snug group-hover:text-indigo-400">
                          {task.title}
                        </h4>
                        {task.description && (
                          <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                            {task.description}
                          </p>
                        )}
                      </button>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <DueDateChip
                          dueDate={task.dueDate}
                          status={task.status}
                        />
                        {totalSubs > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-slate-500/15 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                            <CheckSquare className="h-3 w-3 text-emerald-400" />
                            {doneSubs}/{totalSubs}
                          </span>
                        )}
                      </div>

                      {/* Footer: Assignee + One-Click Move Buttons */}
                      <div className="mt-3 flex items-center justify-between border-t border-slate-500/15 pt-2.5">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                          <User className="h-3.5 w-3.5" />
                          <span>{task.assigneeName || "Unassigned"}</span>
                        </div>

                        <div className="flex items-center gap-1">
                          {colIdx > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                void onMoveTask(
                                  task.id,
                                  COLUMNS[colIdx - 1].status
                                )
                              }
                              title={`Move to ${
                                STATUS_LABELS[COLUMNS[colIdx - 1].status]
                              }`}
                              className="rounded-md bg-slate-500/15 p-1 text-slate-300 transition hover:bg-indigo-500/25 hover:text-indigo-300"
                            >
                              <ChevronLeft className="h-3.5 w-3.5" />
                            </button>
                          )}
                          {colIdx < COLUMNS.length - 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                void onMoveTask(
                                  task.id,
                                  COLUMNS[colIdx + 1].status
                                )
                              }
                              title={`Move to ${
                                STATUS_LABELS[COLUMNS[colIdx + 1].status]
                              }`}
                              className="rounded-md bg-slate-500/15 p-1 text-slate-300 transition hover:bg-indigo-500/25 hover:text-indigo-300"
                            >
                              <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
