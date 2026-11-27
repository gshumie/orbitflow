import { NextRequest, NextResponse } from "next/server";
import { resolveRequestSession } from "@/lib/auth";
import { demoStore } from "@/lib/demo-store";
import { getPrisma } from "@/lib/prisma";
import type { TaskPriority, TaskStatus } from "@/types";

const VALID_STATUSES: TaskStatus[] = ["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"];
const VALID_PRIORITIES: TaskPriority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];

export async function GET(request: NextRequest) {
  const session = await resolveRequestSession(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const statusFilter = request.nextUrl.searchParams.get("status") as TaskStatus | null;
  const priorityFilter = request.nextUrl.searchParams.get("priority") as TaskPriority | null;
  const projectFilter = request.nextUrl.searchParams.get("projectId");

  const prisma = getPrisma();
  if (!prisma || session.isDemo) {
    let tasks = demoStore.listTasks(session.userId);
    if (statusFilter && VALID_STATUSES.includes(statusFilter)) {
      tasks = tasks.filter((t) => t.status === statusFilter);
    }
    if (priorityFilter && VALID_PRIORITIES.includes(priorityFilter)) {
      tasks = tasks.filter((t) => t.priority === priorityFilter);
    }
    if (projectFilter) {
      tasks = tasks.filter((t) => t.projectId === projectFilter);
    }
    return NextResponse.json({ tasks, mode: "demo" });
  }

  try {
    const tasks = await prisma.task.findMany({
      where: {
        userId: session.userId,
        ...(statusFilter && VALID_STATUSES.includes(statusFilter)
          ? { status: statusFilter }
          : {}),
        ...(priorityFilter && VALID_PRIORITIES.includes(priorityFilter)
          ? { priority: priorityFilter }
          : {}),
        ...(projectFilter ? { projectId: projectFilter } : {}),
      },
      include: {
        project: { select: { id: true, name: true, color: true } },
        subtasks: true,
      },
      orderBy: [{ position: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ tasks, mode: "database" });
  } catch (error) {
    console.error("GET /api/tasks error:", error);
    return NextResponse.json(
      { error: "Failed to load tasks" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const session = await resolveRequestSession(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (!title) {
    return NextResponse.json(
      { error: "Task title is required" },
      { status: 400 }
    );
  }

  const description =
    typeof body.description === "string" ? body.description.trim() || null : null;
  const projectId =
    typeof body.projectId === "string" && body.projectId.trim()
      ? body.projectId.trim()
      : null;
  const status: TaskStatus = VALID_STATUSES.includes(body.status as TaskStatus)
    ? (body.status as TaskStatus)
    : "TODO";
  const priority: TaskPriority = VALID_PRIORITIES.includes(body.priority as TaskPriority)
    ? (body.priority as TaskPriority)
    : "MEDIUM";
  const dueDate =
    typeof body.dueDate === "string" && body.dueDate.trim()
      ? new Date(body.dueDate).toISOString()
      : null;
  const assigneeName =
    typeof body.assigneeName === "string" ? body.assigneeName.trim() || null : null;
  const tags = Array.isArray(body.tags)
    ? body.tags
        .filter((t): t is string => typeof t === "string")
        .map((t) => t.trim())
        .filter(Boolean)
    : [];
  const position = typeof body.position === "number" ? body.position : 0;
  const subtasks = Array.isArray(body.subtasks)
    ? body.subtasks
        .filter(
          (s): s is { title: string; isCompleted?: boolean } =>
            typeof s === "object" &&
            s !== null &&
            typeof (s as { title?: unknown }).title === "string" &&
            (s as { title: string }).title.trim().length > 0
        )
        .map((s) => ({
          title: s.title.trim(),
          isCompleted: Boolean(s.isCompleted),
        }))
    : [];

  const prisma = getPrisma();
  if (!prisma || session.isDemo) {
    const task = demoStore.createTask(session.userId, {
      title,
      description,
      projectId,
      status,
      priority,
      dueDate,
      assigneeName,
      tags,
      position,
      subtasks,
    });
    return NextResponse.json({ task }, { status: 201 });
  }

  try {
    if (projectId) {
      const ownedProject = await prisma.project.findFirst({
        where: { id: projectId, userId: session.userId },
      });
      if (!ownedProject) {
        return NextResponse.json(
          { error: "Referenced project not found" },
          { status: 404 }
        );
      }
    }

    const task = await prisma.task.create({
      data: {
        userId: session.userId,
        projectId,
        title,
        description,
        status,
        priority,
        dueDate: dueDate ? new Date(dueDate) : null,
        assigneeName,
        tags,
        position,
        subtasks: subtasks.length > 0 ? { create: subtasks } : undefined,
      },
      include: {
        project: { select: { id: true, name: true, color: true } },
        subtasks: true,
      },
    });
    return NextResponse.json({ task }, { status: 201 });
  } catch (error) {
    console.error("POST /api/tasks error:", error);
    return NextResponse.json(
      { error: "Failed to create task" },
      { status: 500 }
    );
  }
}
