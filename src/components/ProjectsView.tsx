"use client";

import { Calendar, Edit3, FolderKanban, Plus } from "lucide-react";
import { formatShortDate } from "@/lib/utils";
import type { ProjectItem, TaskItem } from "@/types";

interface ProjectsViewProps {
  projects: ProjectItem[];
  tasks: TaskItem[];
  onCreateProject: () => void;
  onEditProject: (project: ProjectItem) => void;
}

const PROJECT_STATUS_STYLES: Record<string, string> = {
  ACTIVE: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  ON_HOLD: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  COMPLETED: "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",
};

export function ProjectsView({
  projects,
  tasks,
  onCreateProject,
  onEditProject,
}: ProjectsViewProps) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Projects & Milestones</h2>
          <p className="text-xs text-slate-400">
            Track cross-functional initiatives, deadlines, and completion progress.
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateProject}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white shadow-lg shadow-indigo-500/25 hover:bg-indigo-500"
        >
          <Plus className="h-4 w-4" />
          New Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="glass-card flex flex-col items-center justify-center rounded-2xl p-12 text-center">
          <FolderKanban className="h-10 w-10 text-slate-500" />
          <h3 className="mt-3 text-sm font-semibold">No projects yet</h3>
          <p className="mt-1 text-xs text-slate-400">
            Create your first project to organize tasks and track deadlines.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => {
            const projTasks = tasks.filter((t) => t.projectId === project.id);
            const doneTasks = projTasks.filter(
              (t) => t.status === "DONE"
            ).length;
            const pct =
              projTasks.length > 0
                ? Math.round((doneTasks / projTasks.length) * 100)
                : 0;

            return (
              <div
                key={project.id}
                className="glass-card flex flex-col justify-between rounded-2xl p-5 transition hover:border-indigo-500/40"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-3.5 w-3.5 rounded-full shadow-sm"
                        style={{ backgroundColor: project.color }}
                      />
                      <h3 className="text-base font-semibold tracking-tight">
                        {project.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEditProject(project)}
                      aria-label={`Edit ${project.name}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-500/15 hover:text-slate-200"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="mt-2 line-clamp-2 text-xs text-slate-400">
                    {project.description || "No description provided."}
                  </p>
                </div>

                <div className="mt-5 space-y-3">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="text-slate-400">
                        Progress ({doneTasks}/{projTasks.length} tasks)
                      </span>
                      <span className="font-semibold">{pct}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-500/20">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: project.color,
                        }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-500/15 pt-3 text-xs">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        PROJECT_STATUS_STYLES[project.status] ??
                        PROJECT_STATUS_STYLES.ACTIVE
                      }`}
                    >
                      {project.status.replace("_", " ")}
                    </span>

                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <Calendar className="h-3.5 w-3.5" />
                      {project.deadline
                        ? formatShortDate(project.deadline)
                        : "No deadline"}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
