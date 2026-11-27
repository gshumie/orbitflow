import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

export interface SanitizedSupabaseConfig {
  url: string;
  anonKey: string;
  keyFormat: "jwt" | "publishable";
}

/**
 * Sanitizes and validates Supabase environment credentials.
 * Supports both legacy anon JWTs (`eyJ...`) and modern publishable keys (`sb_publishable_...`).
 */
export function sanitizeSupabaseConfig(
  rawUrl?: string | null,
  rawKey?: string | null
): SanitizedSupabaseConfig | null {
  const clean = (val?: string | null) =>
    (val ?? "")
      .trim()
      .replace(/^["']+|["']+$/g, "")
      .replace(/[\r\n\t\0]/g, "");

  const url = clean(rawUrl);
  const anonKey = clean(rawKey);

  if (!url || !anonKey) return null;

  // Reject obvious placeholder values from .env.example
  if (
    url.includes("[PROJECT-REF]") ||
    anonKey.includes("your_key_here") ||
    anonKey.includes("[YOUR-")
  ) {
    return null;
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    return null;
  }

  if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
    return null;
  }

  const isJwt = anonKey.startsWith("eyJ") && anonKey.split(".").length === 3;
  const isPublishable = anonKey.startsWith("sb_publishable_") && anonKey.length > 20;

  if (!isJwt && !isPublishable) {
    return null;
  }

  return {
    url: parsedUrl.origin,
    anonKey,
    keyFormat: isPublishable ? "publishable" : "jwt",
  };
}

/**
 * Sanitizes user-submitted auth credentials before sending to Supabase Auth.
 */
export function sanitizeAuthCredentials(email: string, password: string) {
  const cleanEmail = email
    .trim()
    .toLowerCase()
    .replace(/[\r\n\t\0<>]/g, "");
  const cleanPassword = password.replace(/[\r\n\0]/g, "");

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(cleanEmail)) {
    return { ok: false as const, error: "Please enter a valid email address." };
  }
  if (cleanPassword.length < 6) {
    return {
      ok: false as const,
      error: "Password must be at least 6 characters long.",
    };
  }

  return {
    ok: true as const,
    email: cleanEmail,
    password: cleanPassword,
  };
}

let browserClient: SupabaseClient | null = null;

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (typeof window === "undefined") return null;

  const config = sanitizeSupabaseConfig(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  if (!config) return null;

  if (!browserClient) {
    browserClient = createBrowserClient(config.url, config.anonKey);
  }
  return browserClient;
}

export function isSupabaseConfigured(): boolean {
  return (
    sanitizeSupabaseConfig(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) !== null
  );
}
