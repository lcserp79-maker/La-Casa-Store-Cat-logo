import { createClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Database } from "@/integrations/supabase/types";
import { DEFAULT_ADMIN_PIN, type Product, type StoreConfig } from "./types";

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 5;
const SESSION_HOURS = 12;

export class AdminAuthError extends Error {
  constructor() {
    super("UNAUTHORIZED");
  }
}

export function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"] || process.env["VITE_SUPABASE_ANON_KEY"] || "";
  const url = process.env["SUPABASE_URL"] || process.env["VITE_SUPABASE_URL"] || "";
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export const toProduct = (row: any): Product => ({
  id: row.id,
  name: row.name,
  category: row.category,
  price: Number(row.price),
  promoPrice: row.promo_price ? Number(row.promo_price) : row.promotional_price ? Number(row.promotional_price) : undefined,
  shopeePrice: row.shopee_price ? Number(row.shopee_price) : undefined,
  imageUrl: row.image_url || "",
  shopeeUrl: row.shopee_url ?? undefined,
  variations: Array.isArray(row.variations) && row.variations.length > 0 ? row.variations : undefined,
  description: row.description ?? undefined,
  isActive: Boolean(row.is_active),
  isPromo: Boolean(row.is_promo || (row.promotional_price && row.promotional_price > 0)),
  isNew: Boolean(row.is_new),
});

export const toProductRow = (p: Omit<Product, "id">) => ({
  name: p.name,
  category: p.category,
  price: p.price,
  promo_price: p.promoPrice ?? null,
  promotional_price: p.promoPrice ?? null,
  shopee_price: p.shopeePrice ?? null,
  image_url: p.imageUrl,
  shopee_url: p.shopeeUrl ?? null,
  variations: p.variations ?? [],
  description: p.description ?? null,
  is_active: p.isActive,
  is_promo: p.isPromo,
  is_new: p.isNew,
});

export const toConfig = (row: any): StoreConfig => {
  if (!row) {
    return {
      name: "La Casa Store",
      tagline: "Catálogos Digitais & Decoração Premium",
      whatsappNumber: "5532999999999",
      shopeeStoreUrl: "https://shopee.com.br",
      logoUrl: "/logo.png",
    };
  }
  return {
    name: row.store_name || row.name || "La Casa Store",
    tagline: row.tagline || "Catálogos Digitais & Decoração Premium",
    whatsappNumber: row.whatsapp || row.whatsapp_number || "5532999999999",
    shopeeStoreUrl: row.shopee_store_url || "https://shopee.com.br",
    logoUrl: row.logo_url || "/logo.png",
  };
};

/* ---------- Gestão de Criptografia e PIN Seguro ---------- */

const encoder = new TextEncoder();
const toHex = (buf: ArrayBuffer) =>
  Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");

function timingSafeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function hashPin(pin: string, salt: string) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(pin), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: encoder.encode(salt), iterations: 100_000 },
    key,
    256,
  );
  return toHex(bits);
}

async function sign(payload: string) {
  const secret = process.env["SUPABASE_SERVICE_ROLE_KEY"] || "lacasa-store-master-secret-key-2026";
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(`catalog-admin:${secret}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return toHex(await crypto.subtle.sign("HMAC", key, encoder.encode(payload)));
}

async function loadAccess() {
  const { data, error } = await supabaseAdmin.from("admin_access" as any).select("*").eq("id", true).maybeSingle();
  if (error) {
    return { id: true, pin_hash: null, pin_salt: null, failed_attempts: 0, locked_until: null };
  }
  return data ?? { id: true, pin_hash: null, pin_salt: null, failed_attempts: 0, locked_until: null };
}

async function issueToken(pinHash: string | null) {
  const exp = Date.now() + SESSION_HOURS * 3_600_000;
  return `${exp}.${await sign(`${exp}.${pinHash ?? "default"}`)}`;
}

export async function requireAdmin(token: string) {
  const [expRaw, signature] = token.split(".");
  const exp = Number(expRaw);
  if (!expRaw || !signature || !Number.isFinite(exp) || exp < Date.now()) throw new AdminAuthError();
  const access = await loadAccess();
  const expected = await sign(`${exp}.${access.pin_hash ?? "default"}`);
  if (!timingSafeEqual(signature, expected)) throw new AdminAuthError();
  return supabaseAdmin;
}

async function pinMatches(pin: string, access: Awaited<ReturnType<typeof loadAccess>>) {
  if (!access.pin_hash || !access.pin_salt) return timingSafeEqual(pin, DEFAULT_ADMIN_PIN);
  return timingSafeEqual(await hashPin(pin, access.pin_salt), access.pin_hash);
}

export type LoginResult =
  | { ok: true; token: string }
  | { ok: false; reason: "invalid"; attemptsLeft: number }
  | { ok: false; reason: "locked"; minutes: number };

export async function loginWithPin(pin: string): Promise<LoginResult> {
  const access = await loadAccess();
  const lockedUntil = access.locked_until ? new Date(access.locked_until).getTime() : 0;
  if (lockedUntil > Date.now()) {
    return { ok: false, reason: "locked", minutes: Math.ceil((lockedUntil - Date.now()) / 60_000) };
  }
  if (await pinMatches(pin, access)) {
    await supabaseAdmin.from("admin_access" as any).update({ failed_attempts: 0, locked_until: null }).eq("id", true);
    return { ok: true, token: await issueToken(access.pin_hash) };
  }
  const attempts = (lockedUntil ? 0 : access.failed_attempts) + 1;
  const lock = attempts >= MAX_ATTEMPTS;
  await supabaseAdmin
    .from("admin_access" as any)
    .update({
      failed_attempts: lock ? 0 : attempts,
      locked_until: lock ? new Date(Date.now() + LOCK_MINUTES * 60_000).toISOString() : null,
    })
    .eq("id", true);
  return lock
    ? { ok: false, reason: "locked", minutes: LOCK_MINUTES }
    : { ok: false, reason: "invalid", attemptsLeft: MAX_ATTEMPTS - attempts };
}

export async function changePin(currentPin: string, newPin: string): Promise<{ ok: true; token: string } | { ok: false }> {
  const access = await loadAccess();
  if (!(await pinMatches(currentPin, access))) return { ok: false };
  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)).buffer);
  const hash = await hashPin(newPin, salt);
  const { error } = await supabaseAdmin
    .from("admin_access" as any)
    .upsert({ id: true, pin_hash: hash, pin_salt: salt, failed_attempts: 0, locked_until: null });
  if (error) throw new Error("Não foi possível alterar o PIN.");
  return { ok: true, token: await issueToken(hash) };
}
