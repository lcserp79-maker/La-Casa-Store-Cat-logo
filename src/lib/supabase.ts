import { createClient } from "@supabase/supabase-js";

const envUrl =
  typeof import.meta !== "undefined" && import.meta.env
    ? (import.meta.env["VITE_SUPABASE_URL"] as string | undefined)
    : undefined;

const envKey =
  typeof import.meta !== "undefined" && import.meta.env
    ? (import.meta.env["VITE_SUPABASE_ANON_KEY"] as string | undefined)
    : undefined;

export const supabaseUrl = envUrl || "https://eyhkuhmwqwopeztihru.supabase.co";
export const supabaseAnonKey = envKey || "sb_publishable_vGpO1DfRmV5Aje7dR7rd7A_gpXhw3eM";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});
