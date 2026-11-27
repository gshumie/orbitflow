"use client";

import { useState } from "react";
import { CheckSquare, Plus, Square, Trash2, X } from "lucide-react";
import type {
  ProjectItem,
  SubtaskItem,
  TaskItem,
  TaskPriority,
  TaskStatus,
} from "@/types";

interface TaskModalProps {
  isOpen: boolean;
  task: TaskItem | null;
  defaultStatus?: TaskStatus;
  projects: ProjectItem[];
  onClose: () => void;
  onSave: (payload: {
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
  }) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  onToggleSubtask?: (subtask: SubtaskItem) => Promise<void>;
  onAddSubtask?: (taskId: string, title: string) => Promise<void>;
  onDeleteSubtask?: (subtaskId: string) => Promise<void>;
}

export function TaskModal({
  isOpen,
  task,
  defaultStatus = "TODO",
  projects,
  onClose,
  onSave,
  onDelete,
  onToggleSubtask,
  onAddSubtask,
  onDeleteSubtask,
}: TaskModalProps) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [projectId, setProjectId] = useState<string>(task?.projectId ?? "");
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? defaultStatus);
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? "MEDIUM");
  const [dueDate, setDueDate] = useState(
    task?.dueDate ? task.dueDate.slice(0, 10) : ""
  );
  const [assigneeName, setAssigneeName] = useState(task?.assigneeName ?? "");
  const [tagsInput, setTagsInput] = useState(task ? task.tags.join(", ") : "");
  const [subtaskDraft, setSubtaskDraft] = useState("");
  const [draftSubtasks, setDraftSubtasks] = useState<
    { id: string; title: string; isCompleted: boolean }[]
  >([]);
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  async function handleAddSubtaskClick() {
    const clean = subtaskDraft.trim();
    if (!clean) return;
    if (task && onAddSubtask) {
      await onAddSubtask(task.id, clean);
    } else {
      setDraftSubtasks((prev) => [
        ...prev,
        { id: `draft-${Date.now()}`, title: clean, isCompleted: false },
      ]);
    }
    setSubtaskDraft("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const tags = tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      await onSave({
        id: task?.id,
        title: title.trim(),
        description: description.trim() || null,
        projectId: projectId || null,
        status,
        priority,
        dueDate: dueDate ? new Date(`${dueDate}T17:00:00`).toISOString() : null,
        assigneeName: assigneeName.trim() || null,
        tags,
        newSubtasks: task
          ? undefined
          : draftSubtasks.map((s) => ({
              title: s.title,
              isCompleted: s.isCompleted,
            })),
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  const activeSubtasks = task ? task.subtasks : draftSubtasks;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div className="glass-card relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl p-6 shadow-2xl">
        <button
          onClick={onClose}
          aria-label="Close task modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-500/15"
        >
          <X className="h-4 w-4" />
        </button>

        <h2 className="text-lg font-semibold tracking-tight">
          {task ? "Edit Task" : "Create New Task"}
        </h2>
        <p className="mt-0.5 text-xs text-slate-400">
          Set priority, deadline, project assignment, and checklist milestones.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              Task Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Ship interactive Kanban sprint board"
              className="w-full rounded-xl border border-slate-500/25 bg-slate-900/35 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Context, acceptance criteria, or links..."
              className="w-full rounded-xl border border-slate-500/25 bg-slate-900/35 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full rounded-xl border border-slate-500/25 bg-slate-900/50 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              >
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="IN_REVIEW">In Review</option>
                <option value="DONE">Done</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full rounded-xl border border-slate-500/25 bg-slate-900/50 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-xl border border-slate-500/25 bg-slate-900/35 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Project
              </label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full rounded-xl border border-slate-500/25 bg-slate-900/50 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              >
                <option value="">No project</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Assignee
              </label>
              <input
                type="text"
                value={assigneeName}
                onChange={(e) => setAssigneeName(e.target.value)}
                placeholder="e.g., Alex Rivera"
                className="w-full rounded-xl border border-slate-500/25 bg-slate-900/35 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="frontend, sprint-12, api"
              className="w-full rounded-xl border border-slate-500/25 bg-slate-900/35 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          {/* Subtask Checklist */}
          <div className="rounded-xl border border-slate-500/20 bg-slate-900/25 p-3.5">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Subtask Checklist
              </span>
              <span className="text-xs text-slate-400">
                {activeSubtasks.filter((s) => s.isCompleted).length}/
                {activeSubtasks.length} done
              </span>
            </div>

            <div className="space-y-2">
              {activeSubtasks.map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between gap-2 rounded-lg bg-slate-500/10 px-2.5 py-1.5 text-xs"
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (task && onToggleSubtask) {
                        void onToggleSubtask(sub as SubtaskItem);
                      } else {
                        setDraftSubtasks((prev) =>
                          prev.map((d) =>
                            d.id === sub.id
                              ? { ...d, isCompleted: !d.isCompleted }
                              : d
                          )
                        );
                      }
                    }}
                    className="flex flex-1 items-center gap-2 text-left"
                  >
                    {sub.isCompleted ? (
                      <CheckSquare className="h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <Square className="h-4 w-4 shrink-0 text-slate-400" />
                    )}
                    <span
                      className={
                        sub.isCompleted ? "line-through text-slate-400" : ""
                      }
                    >
                      {sub.title}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (task && onDeleteSubtask) {
                        void onDeleteSubtask(sub.id);
                      } else {
                        setDraftSubtasks((prev) =>
                          prev.filter((d) => d.id !== sub.id)
                        );
                      }
                    }}
                    className="rounded p-1 text-slate-400 hover:text-rose-400"
                    aria-label="Remove subtask"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-2.5 flex gap-2">
              <input
                type="text"
                value={subtaskDraft}
                onChange={(e) => setSubtaskDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void handleAddSubtaskClick();
                  }
                }}
                placeholder="Add a checklist item..."
                className="flex-1 rounded-lg border border-slate-500/25 bg-slate-900/40 px-2.5 py-1.5 text-xs outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={() => void handleAddSubtaskClick()}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-500/20 px-2.5 py-1.5 text-xs font-medium hover:bg-slate-500/30"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            {task && onDelete ? (
              <button
                type="button"
                onClick={async () => {
                  await onDelete(task.id);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/20"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Task
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-500/25 px-4 py-2 text-xs font-medium hover:bg-slate-500/10"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white shadow-lg shadow-indigo-500/25 hover:bg-indigo-500 disabled:opacity-50"
              >
                {saving ? "Saving..." : task ? "Save Changes" : "Create Task"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
