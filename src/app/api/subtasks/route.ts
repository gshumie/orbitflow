import { NextRequest, NextResponse } from "next/server";
import { resolveRequestSession } from "@/lib/auth";
import { demoStore } from "@/lib/demo-store";
import { getPrisma } from "@/lib/prisma";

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

  const taskId = typeof body.taskId === "string" ? body.taskId.trim() : "";
  const title = typeof body.title === "string" ? body.title.trim() : "";

  if (!taskId || !title) {
    return NextResponse.json(
      { error: "taskId and title are required" },
      { status: 400 }
    );
  }

  const prisma = getPrisma();
  if (!prisma || session.isDemo) {
    const subtask = demoStore.createSubtask(session.userId, taskId, title);
    if (!subtask) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }
    return NextResponse.json({ subtask }, { status: 201 });
  }

  try {
    const parentTask = await prisma.task.findFirst({
      where: { id: taskId, userId: session.userId },
    });
    if (!parentTask) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    const subtask = await prisma.subtask.create({
      data: { taskId, title, isCompleted: false },
    });
    return NextResponse.json({ subtask }, { status: 201 });
  } catch (error) {
    console.error("POST /api/subtasks error:", error);
    return NextResponse.json(
      { error: "Failed to create subtask" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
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

  const id = typeof body.id === "string" ? body.id.trim() : "";
  if (!id) {
    return NextResponse.json({ error: "Subtask id is required" }, { status: 400 });
  }

  const updateData: { title?: string; isCompleted?: boolean } = {};
  if (typeof body.title === "string" && body.title.trim()) {
    updateData.title = body.title.trim();
  }
  if (typeof body.isCompleted === "boolean") {
    updateData.isCompleted = body.isCompleted;
  }

  const prisma = getPrisma();
  if (!prisma || session.isDemo) {
    const subtask = demoStore.updateSubtask(session.userId, id, updateData);
    if (!subtask) {
      return NextResponse.json({ error: "Subtask not found" }, { status: 404 });
    }
    return NextResponse.json({ subtask });
  }

  try {
    const existing = await prisma.subtask.findFirst({
      where: { id, task: { userId: session.userId } },
    });
    if (!existing) {
      return NextResponse.json({ error: "Subtask not found" }, { status: 404 });
    }

    const subtask = await prisma.subtask.update({
      where: { id },
      data: updateData,
    });
    return NextResponse.json({ subtask });
  } catch (error) {
    console.error("PATCH /api/subtasks error:", error);
    return NextResponse.json(
      { error: "Failed to update subtask" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const session = await resolveRequestSession(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = request.nextUrl.searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ error: "Subtask id is required" }, { status: 400 });
  }

  const prisma = getPrisma();
  if (!prisma || session.isDemo) {
    const deleted = demoStore.deleteSubtask(session.userId, id);
    if (!deleted) {
      return NextResponse.json({ error: "Subtask not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  }

  try {
    const existing = await prisma.subtask.findFirst({
      where: { id, task: { userId: session.userId } },
    });
    if (!existing) {
      return NextResponse.json({ error: "Subtask not found" }, { status: 404 });
    }
    await prisma.subtask.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/subtasks error:", error);
    return NextResponse.json(
      { error: "Failed to delete subtask" },
      { status: 500 }
    );
  }
}
