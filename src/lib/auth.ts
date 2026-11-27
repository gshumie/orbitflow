import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import {
  DEMO_COOKIE_NAME,
  DEMO_HEADER_NAME,
  DEMO_USER_ID,
} from "@/lib/demo-data";
import { sanitizeSupabaseConfig } from "@/lib/supabase";
import type { AuthSession } from "@/types";

/**
 * Resolves the authenticated user from Supabase SSR cookies or Bearer token,
 * or returns the isolated Demo session when Demo Mode is explicitly active.
 */
export async function resolveRequestSession(
  request: NextRequest
): Promise<AuthSession | null> {
  const config = sanitizeSupabaseConfig(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  // 1. Check Supabase Auth if configured
  if (config) {
    try {
      const authHeader = request.headers.get("authorization");
      const bearerToken = authHeader?.startsWith("Bearer ")
        ? authHeader.slice(7).trim()
        : undefined;

      const cookieStore = await cookies();
      const supabase = createServerClient(config.url, config.anonKey, {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll() {
            // Route handlers only read cookies for auth verification
          },
        },
      });

      const {
        data: { user },
      } = bearerToken
        ? await supabase.auth.getUser(bearerToken)
        : await supabase.auth.getUser();

      if (user) {
        return {
          userId: user.id,
          email: user.email ?? "user@orbitflow.app",
          name:
            (user.user_metadata?.full_name as string | undefined) ??
            user.email?.split("@")[0],
          isDemo: false,
        };
      }
    } catch {
      // Fall through to demo check if Supabase check fails
    }
  }

  // 2. Check explicit Demo Mode session
  const demoHeader = request.headers.get(DEMO_HEADER_NAME);
  const demoCookie = request.cookies.get(DEMO_COOKIE_NAME)?.value;

  if (demoHeader === "1" || demoCookie === "1") {
    return {
      userId: DEMO_USER_ID,
      email: "demo@orbitflow.app",
      name: "Demo Workspace",
      isDemo: true,
    };
  }

  return null;
}
