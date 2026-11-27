import { NextRequest, NextResponse } from "next/server";
import { resolveRequestSession } from "@/lib/auth";
import { demoStore } from "@/lib/demo-store";
import { getPrisma } from "@/lib/prisma";
import type { TaskPriority, TaskStatus } from "@/types";

const VALID_STATUSES: TaskStatus[] = ["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"];
const VALID_PRIORITIES: TaskPriority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  const session = await resolveRequestSession(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const prisma = getPrisma();

  if (!prisma || session.isDemo) {
    const task = demoStore
      .listTasks(session.userId)
      .find((t) => t.id === id);
    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }
    return NextResponse.json({ task });
  }

  try {
    const task = await prisma.task.findFirst({
      where: { id, userId: session.userId },
      include: {
        project: { select: { id: true, name: true, color: true } },
        subtasks: true,
      },
    });
    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }
    return NextResponse.json({ task });
  } catch (error) {
    console.error("GET /api/tasks/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch task" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const session = await resolveRequestSession(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const updateData: {
    title?: string;
    description?: string | null;
    projectId?: string | null;
    status?: TaskStatus;
    priority?: TaskPriority;
    dueDate?: string | null;
    assigneeName?: string | null;
    tags?: string[];
    position?: number;
  } = {};

  if (typeof body.title === "string" && body.title.trim()) {
    updateData.title = body.title.trim();
  }
  if (body.description !== undefined) {
    updateData.description =
      typeof body.description === "string" ? body.description.trim() || null : null;
  }
  if (body.projectId !== undefined) {
    updateData.projectId =
      typeof body.projectId === "string" && body.projectId.trim()
        ? body.projectId.trim()
        : null;
  }
  if (VALID_STATUSES.includes(body.status as TaskStatus)) {
    updateData.status = body.status as TaskStatus;
  }
  if (VALID_PRIORITIES.includes(body.priority as TaskPriority)) {
    updateData.priority = body.priority as TaskPriority;
  }
  if (body.dueDate !== undefined) {
    updateData.dueDate =
      typeof body.dueDate === "string" && body.dueDate.trim()
        ? new Date(body.dueDate).toISOString()
        : null;
  }
  if (body.assigneeName !== undefined) {
    updateData.assigneeName =
      typeof body.assigneeName === "string" ? body.assigneeName.trim() || null : null;
  }
  if (Array.isArray(body.tags)) {
    updateData.tags = body.tags
      .filter((t): t is string => typeof t === "string")
      .map((t) => t.trim())
      .filter(Boolean);
  }
  if (typeof body.position === "number") {
    updateData.position = body.position;
  }

  const prisma = getPrisma();
  if (!prisma || session.isDemo) {
    const task = demoStore.updateTask(session.userId, id, updateData);
    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }
    return NextResponse.json({ task });
  }

  try {
    const existing = await prisma.task.findFirst({
      where: { id, userId: session.userId },
    });
    if (!existing) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    if (updateData.projectId) {
      const ownedProject = await prisma.project.findFirst({
        where: { id: updateData.projectId, userId: session.userId },
      });
      if (!ownedProject) {
        return NextResponse.json(
          { error: "Referenced project not found" },
          { status: 404 }
        );
      }
    }

    const task = await prisma.task.update({
      where: { id },
      data: {
        ...updateData,
        dueDate:
          updateData.dueDate !== undefined
            ? updateData.dueDate
              ? new Date(updateData.dueDate)
              : null
            : undefined,
      },
      include: {
        project: { select: { id: true, name: true, color: true } },
        subtasks: true,
      },
    });
    return NextResponse.json({ task });
  } catch (error) {
    console.error("PATCH /api/tasks/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update task" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const session = await resolveRequestSession(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const prisma = getPrisma();

  if (!prisma || session.isDemo) {
    const deleted = demoStore.deleteTask(session.userId, id);
    if (!deleted) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  }

  try {
    const existing = await prisma.task.findFirst({
      where: { id, userId: session.userId },
    });
    if (!existing) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }
    await prisma.task.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/tasks/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete task" },
      { status: 500 }
    );
  }
}
