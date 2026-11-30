import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

function supabaseUrl() {
  const configured = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  if (!configured) return null;
  return configured.startsWith("http") ? configured : `https://${configured}.supabase.co`;
}

function supabaseAnonKey() {
  // SUPABASE_KEY is intentionally not used: it may be a privileged server secret.
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || null;
}

export async function createSupabaseServerClient() {
  const url = supabaseUrl();
  const key = supabaseAnonKey();
  if (!url || !key) return null;

  const cookieStore = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components cannot write cookies. Middleware refreshes the session instead.
        }
      },
    },
  });
}

export async function createClient() {
  const client = await createSupabaseServerClient();
  if (!client) throw new Error("Configuration Supabase manquante.");
  return client;
}

export function isSupabaseConfigured() {
  return Boolean(supabaseUrl() && supabaseAnonKey());
}
