import { NextResponse } from "next/server";
import { getPrisma, isDatabaseConfigured } from "@/lib/prisma";
import { isSupabaseConfigured } from "@/lib/supabase";

export async function GET() {
  const dbConfigured = isDatabaseConfigured();
  const supabaseConfigured = isSupabaseConfigured();
  let dbConnected = false;

  if (dbConfigured) {
    try {
      const prisma = getPrisma();
      if (prisma) {
        await prisma.$queryRaw`SELECT 1`;
        dbConnected = true;
      }
    } catch {
      dbConnected = false;
    }
  }

  return NextResponse.json({
    status: "ok",
    app: "OrbitFlow",
    mode: dbConnected ? "database" : "demo",
    databaseConfigured: dbConfigured,
    databaseConnected: dbConnected,
    supabaseConfigured,
    timestamp: new Date().toISOString(),
  });
}
