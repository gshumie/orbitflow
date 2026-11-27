import { NextRequest, NextResponse } from "next/server";
import { resolveRequestSession } from "@/lib/auth";
import { demoStore } from "@/lib/demo-store";
import { getPrisma } from "@/lib/prisma";
import type { ProjectStatus } from "@/types";

const VALID_STATUSES: ProjectStatus[] = ["ACTIVE", "ON_HOLD", "COMPLETED"];

export async function GET(request: NextRequest) {
  const session = await resolveRequestSession(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const prisma = getPrisma();
  if (!prisma || session.isDemo) {
    return NextResponse.json({
      projects: demoStore.listProjects(session.userId),
      mode: "demo",
    });
  }

  try {
    const projects = await prisma.project.findMany({
      where: { userId: session.userId },
      include: { _count: { select: { tasks: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ projects, mode: "database" });
  } catch (error) {
    console.error("GET /api/projects error:", error);
    return NextResponse.json(
      { error: "Failed to load projects" },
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

  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) {
    return NextResponse.json(
      { error: "Project name is required" },
      { status: 400 }
    );
  }

  const description =
    typeof body.description === "string" ? body.description.trim() || null : null;
  const color =
    typeof body.color === "string" && /^#[0-9a-fA-F]{6}$/.test(body.color.trim())
      ? body.color.trim()
      : "#6366f1";
  const status: ProjectStatus = VALID_STATUSES.includes(body.status as ProjectStatus)
    ? (body.status as ProjectStatus)
    : "ACTIVE";
  const deadline =
    typeof body.deadline === "string" && body.deadline.trim()
      ? new Date(body.deadline).toISOString()
      : null;

  const prisma = getPrisma();
  if (!prisma || session.isDemo) {
    const project = demoStore.createProject(session.userId, {
      name,
      description,
      color,
      status,
      deadline,
    });
    return NextResponse.json({ project }, { status: 201 });
  }

  try {
    const project = await prisma.project.create({
      data: {
        userId: session.userId,
        name,
        description,
        color,
        status,
        deadline: deadline ? new Date(deadline) : null,
      },
      include: { _count: { select: { tasks: true } } },
    });
    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    console.error("POST /api/projects error:", error);
    return NextResponse.json(
      { error: "Failed to create project" },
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
    return NextResponse.json({ error: "Project id is required" }, { status: 400 });
  }

  const updateData: {
    name?: string;
    description?: string | null;
    color?: string;
    status?: ProjectStatus;
    deadline?: string | null;
  } = {};

  if (typeof body.name === "string" && body.name.trim()) {
    updateData.name = body.name.trim();
  }
  if (body.description !== undefined) {
    updateData.description =
      typeof body.description === "string" ? body.description.trim() || null : null;
  }
  if (typeof body.color === "string" && /^#[0-9a-fA-F]{6}$/.test(body.color.trim())) {
    updateData.color = body.color.trim();
  }
  if (VALID_STATUSES.includes(body.status as ProjectStatus)) {
    updateData.status = body.status as ProjectStatus;
  }
  if (body.deadline !== undefined) {
    updateData.deadline =
      typeof body.deadline === "string" && body.deadline.trim()
        ? new Date(body.deadline).toISOString()
        : null;
  }

  const prisma = getPrisma();
  if (!prisma || session.isDemo) {
    const project = demoStore.updateProject(session.userId, id, updateData);
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }
    return NextResponse.json({ project });
  }

  try {
    const existing = await prisma.project.findFirst({
      where: { id, userId: session.userId },
    });
    if (!existing) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const project = await prisma.project.update({
      where: { id },
      data: {
        ...updateData,
        deadline:
          updateData.deadline !== undefined
            ? updateData.deadline
              ? new Date(updateData.deadline)
              : null
            : undefined,
      },
      include: { _count: { select: { tasks: true } } },
    });
    return NextResponse.json({ project });
  } catch (error) {
    console.error("PATCH /api/projects error:", error);
    return NextResponse.json(
      { error: "Failed to update project" },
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
    return NextResponse.json({ error: "Project id is required" }, { status: 400 });
  }

  const prisma = getPrisma();
  if (!prisma || session.isDemo) {
    const deleted = demoStore.deleteProject(session.userId, id);
    if (!deleted) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  }

  try {
    const existing = await prisma.project.findFirst({
      where: { id, userId: session.userId },
    });
    if (!existing) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    await prisma.project.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/projects error:", error);
    return NextResponse.json(
      { error: "Failed to delete project" },
      { status: 500 }
    );
  }
}
