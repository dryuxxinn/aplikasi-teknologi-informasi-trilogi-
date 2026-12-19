import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function isPlaceholder(value: string | undefined): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  return trimmed.length === 0 || trimmed.includes("[") || trimmed.includes("]");
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return !isPlaceholder(url) && !isPlaceholder(key);
}

let cachedClient: SupabaseClient | null = null;

/**
 * Mengutamakan SUPABASE_SERVICE_ROLE_KEY di sisi server (jika diatur di Vercel/.env.local)
 * agar aman saat Row Level Security (RLS) diaktifkan, dengan fallback ke ANON_KEY untuk dev.
 */
export function getSupabaseClient(): SupabaseClient {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (isPlaceholder(supabaseUrl) || isPlaceholder(supabaseKey)) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL dan kunci Supabase belum diatur di .env.local atau Environment Variables Vercel."
    );
  }

  if (!cachedClient) {
    cachedClient = createClient(supabaseUrl!, supabaseKey!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }

  return cachedClient;
}
