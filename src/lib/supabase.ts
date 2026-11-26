import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  (import.meta.env["VITE_SUPABASE_URL"] as string) ||
  "https://eyhkuhmwqwopeztihru.supabase.co";

const supabaseAnonKey =
  (import.meta.env["VITE_SUPABASE_ANON_KEY"] as string) ||
  "sb_publishable_vGpO1DfRmV5Aje7dR7rd7A_gpXhw3eM";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
