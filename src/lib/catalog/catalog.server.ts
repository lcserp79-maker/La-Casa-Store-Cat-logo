// Server-only helpers for the catalog. Load with `await import()` inside server function handlers.
import { createClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Database } from "@/integrations/supabase/types";
import { DEFAULT_ADMIN_PIN, type Product, type StoreConfig } from "./types";

type ProductRow = Database["public"]["Tables"]["products"]["Row"];

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 5;
const SESSION_HOURS = 12;

export class AdminAuthError extends Error {
  constructor() {
    super("UNAUTHORIZED");
  }
}

export function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"] ?? process.env["VITE_SUPABASE_ANON_KEY"] ?? "";
  const url = process.env["SUPABASE_URL"] ?? process.env["VITE_SUPABASE_URL"] ?? "";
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
  promoPrice: row.promo_price === null || row.promo_price === undefined ? undefined : Number(row.promo_price),
  shopeePrice: row.shopee_price === null || row.shopee_price === undefined ? undefined : Number(row.shopee_price),
  imageUrl: row.image_url,
  shopeeUrl: row.shopee_url ?? undefined,
  variations: Array.isArray(row.variations) && row.variations.length ? row.variations : undefined,
  description: row.description ?? undefined,
  isActive: Boolean(row.is_active),
  isPromo: Boolean(row.is_promo),
  isNew: Boolean(row.is_new),
});

export const toProductRow = (p: Omit<Product, "id">) => ({
  name: p.name,
  category: p.category,
  price: p.price,
  promo_price: p.promoPrice ?? null,
  shopee_price: p.shopeePrice ?? null,
  image_url: p.imageUrl,
  shopee_url: p.shopeeUrl ?? null,
  variations: p.variations ?? [],
  description: p.description ?? null,
  is_active: p.isActive,
  is_promo: p.isPromo,
  is_new: p.isNew,
});

export const toConfig = (row: any): StoreConfig => ({
  name: row?.store_name ?? row?.name ?? "La Casa Store",
  tagline: row?.tagline ?? "Catálogos Digitais & Decoração Premium para o Seu Lar",
  whatsappNumber: row?.whatsapp ?? row?.whatsapp_number ?? "5532999999999",
  shopeeStoreUrl: row?.shopee_store_url ?? "https://shopee.com.br",
  logoUrl: row?.logo_url ?? "/logo.png",
});

/* ---------- PIN + admin session ---------- */

const encoder = new TextEncoder();
const toHex = (buf: ArrayBuffer) =>
  Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");

async function hashPin(pin: string, saltHex: string): Promise<string> {
  const saltBytes = new Uint8Array(saltHex.match(/.{1,2}/g)?.map((byte) => parseInt(byte, 16)) ?? []);
  const pinBytes = encoder.encode(pin);
  const combined = new Uint8Array(saltBytes.length + pinBytes.length);
  combined.set(saltBytes);
  combined.set(pinBytes, saltBytes.length);
  const digest = await crypto.subtle.digest("SHA-256", combined);
  return toHex(digest);
}

function randomSalt(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return toHex(bytes.buffer);
}

async function signToken(payload: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return `${btoa(payload)}.${toHex(signature)}`;
}

async function verifyToken(token: string, secret: string): Promise<boolean> {
  const [b64, signatureHex] = token.split(".");
  if (!b64 || !signatureHex) return false;
  try {
    const payload = atob(b64);
    const [tag, expStr] = payload.split(":");
    if (tag !== "admin" || !expStr) return false;
    const exp = Number(expStr);
    if (!Number.isFinite(exp) || Date.now() > exp) return false;

    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"],
    );
    const expectedSigBytes = new Uint8Array(signatureHex.match(/.{1,2}/g)?.map((b) => parseInt(b, 16)) ?? []);
    return crypto.subtle.verify("HMAC", key, expectedSigBytes, encoder.encode(payload));
  } catch {
    return false;
  }
}

async function getAdminAccessRow() {
  const { data, error } = await supabaseAdmin.from("admin_access" as any).select("*").eq("id", true).maybeSingle();
  if (error || !data) {
    throw new Error("Tabela admin_access não acessível. Execute a migração SQL.");
  }
  return data as {
    pin_hash: string | null;
    pin_salt: string | null;
    failed_attempts: number;
    locked_until: string | null;
  };
}

async function getAdminSecret(): Promise<string> {
  const row = await getAdminAccessRow();
  return (row.pin_hash ?? "") + (row.pin_salt ?? "fallback-salt-lacasa");
}

export async function requireAdmin(token: string) {
  const secret = await getAdminSecret();
  const valid = await verifyToken(token, secret);
  if (!valid) throw new AdminAuthError();
}

export type LoginResult =
  | { ok: true; token: string }
  | { ok: false; reason: "invalid"; attemptsLeft: number }
  | { ok: false; reason: "locked"; minutes: number };

export async function loginWithPin(pin: string): Promise<LoginResult> {
  const row = await getAdminAccessRow();
  const now = Date.now();

  if (row.locked_until && new Date(row.locked_until).getTime() > now) {
    const minutes = Math.ceil((new Date(row.locked_until).getTime() - now) / 60_000);
    return { ok: false, reason: "locked", minutes };
  }

  let pinHash = row.pin_hash;
  let pinSalt = row.pin_salt;

  if (!pinHash || !pinSalt) {
    pinSalt = randomSalt();
    pinHash = await hashPin(DEFAULT_ADMIN_PIN, pinSalt);
    await supabaseAdmin
      .from("admin_access" as any)
      .update({ pin_hash: pinHash, pin_salt: pinSalt })
      .eq("id", true);
  }

  const computed = await hashPin(pin, pinSalt);
  if (computed === pinHash) {
    await supabaseAdmin.from("admin_access" as any).update({ failed_attempts: 0, locked_until: null }).eq("id", true);
    const exp = now + SESSION_HOURS * 3600 * 1000;
    const token = await signToken(`admin:${exp}`, pinHash + pinSalt);
    return { ok: true, token };
  }

  const failed = row.failed_attempts + 1;
  const locked = failed >= MAX_ATTEMPTS;
  const lockedUntil = locked ? new Date(now + LOCK_MINUTES * 60_000).toISOString() : null;

  await supabaseAdmin
    .from("admin_access" as any)
    .update({ failed_attempts: locked ? 0 : failed, locked_until: lockedUntil })
    .eq("id", true);

  if (locked) return { ok: false, reason: "locked", minutes: LOCK_MINUTES };
  return { ok: false, reason: "invalid", attemptsLeft: MAX_ATTEMPTS - failed };
}

export async function changePin(
  currentPin: string,
  newPin: string,
): Promise<{ ok: true; token: string } | { ok: false }> {
  const login = await loginWithPin(currentPin);
  if (!login.ok) return { ok: false };

  const salt = randomSalt();
  const hash = await hashPin(newPin, salt);
  await supabaseAdmin
    .from("admin_access" as any)
    .update({ pin_hash: hash, pin_salt: salt, failed_attempts: 0, locked_until: null })
    .eq("id", true);

  const exp = Date.now() + SESSION_HOURS * 3600 * 1000;
  const token = await signToken(`admin:${exp}`, hash + salt);
  return { ok: true, token };
}
