"use client";

import { useState } from "react";
import { Trash2, X } from "lucide-react";
import type { ProjectItem, ProjectStatus } from "@/types";

const COLOR_PRESETS = [
  "#6366f1",
  "#06b6d4",
  "#ec4899",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#f43f5e",
];

interface ProjectModalProps {
  isOpen: boolean;
  project: ProjectItem | null;
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    name: string;
    description: string | null;
    color: string;
    status: ProjectStatus;
    deadline: string | null;
  }) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}

export function ProjectModal({
  isOpen,
  project,
  onClose,
  onSave,
  onDelete,
}: ProjectModalProps) {
  const [name, setName] = useState(project?.name ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [color, setColor] = useState(project?.color || "#6366f1");
  const [status, setStatus] = useState<ProjectStatus>(project?.status ?? "ACTIVE");
  const [deadline, setDeadline] = useState(
    project?.deadline ? project.deadline.slice(0, 10) : ""
  );
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onSave({
        id: project?.id,
        name: name.trim(),
        description: description.trim() || null,
        color,
        status,
        deadline: deadline ? new Date(`${deadline}T17:00:00`).toISOString() : null,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div className="glass-card relative w-full max-w-lg rounded-2xl p-6 shadow-2xl">
        <button
          onClick={onClose}
          aria-label="Close project modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-500/15"
        >
          <X className="h-4 w-4" />
        </button>

        <h2 className="text-lg font-semibold tracking-tight">
          {project ? "Edit Project" : "New Project"}
        </h2>
        <p className="mt-0.5 text-xs text-slate-400">
          Organize milestones, deadlines, and tasks under a dedicated initiative.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              Project Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., OrbitFlow v2.0 Launch"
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
              placeholder="Key deliverables and scope..."
              className="w-full rounded-xl border border-slate-500/25 bg-slate-900/35 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className="w-full rounded-xl border border-slate-500/25 bg-slate-900/50 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              >
                <option value="ACTIVE">Active</option>
                <option value="ON_HOLD">On Hold</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Target Deadline
              </label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full rounded-xl border border-slate-500/25 bg-slate-900/35 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-slate-400">
              Accent Color
            </label>
            <div className="flex flex-wrap gap-2.5">
              {COLOR_PRESETS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-label={`Select color ${c}`}
                  className="h-7 w-7 rounded-full transition-transform hover:scale-110"
                  style={{
                    backgroundColor: c,
                    boxShadow:
                      color === c ? `0 0 0 2px #0f172a, 0 0 0 4px ${c}` : "none",
                  }}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-3">
            {project && onDelete ? (
              <button
                type="button"
                onClick={async () => {
                  await onDelete(project.id);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/20"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Project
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
                {saving ? "Saving..." : project ? "Save Changes" : "Create Project"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
