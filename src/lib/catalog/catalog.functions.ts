import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { pinSchema, type Product, type StoreConfig } from "./types";

const httpUrl = z
  .string()
  .trim()
  .max(2000)
  .refine((v) => /^https?:\/\/\S+$/i.test(v), "URL inválida");
const money = z.number().positive().max(9_999_999);
const token = z.string().min(10).max(250);

const productInput = z
  .object({
    id: z.string().min(1).max(64).optional(),
    name: z.string().trim().min(1).max(120),
    category: z.string().trim().min(1).max(40),
    price: money,
    promoPrice: money.optional(),
    shopeePrice: money.optional(),
    imageUrl: httpUrl.or(z.literal("")),
    shopeeUrl: httpUrl.optional(),
    variations: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
    description: z.string().trim().max(500).optional(),
    isActive: z.boolean(),
    isPromo: z.boolean(),
    isNew: z.boolean(),
  })
  .refine((p) => p.promoPrice === undefined || p.promoPrice < p.price, "Preço promocional deve ser menor");

const storeInput = z.object({
  name: z.string().trim().min(1).max(60),
  tagline: z.string().trim().max(120),
  whatsappNumber: z.string().regex(/^\d{10,15}$/),
  shopeeStoreUrl: httpUrl.or(z.literal("")),
  logoUrl: httpUrl.optional(),
});

export const getCatalog = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ products: Product[]; config: StoreConfig }> => {
    const { publicClient, toProduct, toConfig } = await import("./catalog.server");
    const db = publicClient();
    const [products, settings] = await Promise.all([
      db.from("products").select("*").eq("is_active", true).order("created_at", { ascending: false }).limit(1000),
      db.from("store_settings").select("*").limit(1).maybeSingle(),
    ]);
    if (products.error || settings.error) {
      console.error("getCatalog error:", products.error ?? settings.error);
      throw new Error("Não foi possível carregar o catálogo.");
    }
    return {
      products: (products.data || []).map(toProduct),
      config: toConfig(settings.data),
    };
  },
);

export const adminLogin = createServerFn({ method: "POST" })
  .inputValidator(z.object({ pin: z.string().max(8) }))
  .handler(async ({ data }) => {
    const { loginWithPin } = await import("./catalog.server");
    return loginWithPin(data.pin);
  });

export const adminListProducts = createServerFn({ method: "POST" })
  .inputValidator(z.object({ token }))
  .handler(async ({ data }): Promise<Product[]> => {
    const { requireAdmin, toProduct } = await import("./catalog.server");
    const db = await requireAdmin(data.token);
    const { data: rows, error } = await db.from("products").select("*").order("created_at", { ascending: false }).limit(1000);
    if (error) throw new Error("Não foi possível carregar os produtos.");
    return (rows || []).map(toProduct);
  });

export const adminSaveProduct = createServerFn({ method: "POST" })
  .inputValidator(z.object({ token, product: productInput }))
  .handler(async ({ data }) => {
    const { requireAdmin, toProductRow } = await import("./catalog.server");
    const db = await requireAdmin(data.token);
    const { id, ...fields } = data.product;
    const row = toProductRow(fields);
    const { error } = id
      ? await db.from("products").update(row).eq("id", id)
      : await db.from("products").insert(row);
    if (error) throw new Error("Não foi possível salvar o produto: " + error.message);
    return { ok: true };
  });

export const adminSetProductActive = createServerFn({ method: "POST" })
  .inputValidator(z.object({ token, id: z.string().min(1).max(64), isActive: z.boolean() }))
  .handler(async ({ data }) => {
    const { requireAdmin } = await import("./catalog.server");
    const db = await requireAdmin(data.token);
    const { error } = await db.from("products").update({ is_active: data.isActive }).eq("id", data.id);
    if (error) throw new Error("Não foi possível alterar o status do produto.");
    return { ok: true };
  });

export const adminDeleteProduct = createServerFn({ method: "POST" })
  .inputValidator(z.object({ token, id: z.string().min(1).max(64) }))
  .handler(async ({ data }) => {
    const { requireAdmin } = await import("./catalog.server");
    const db = await requireAdmin(data.token);
    const { error } = await db.from("products").delete().eq("id", data.id);
    if (error) throw new Error("Não foi possível excluir o produto.");
    return { ok: true };
  });

export const adminUpdateStore = createServerFn({ method: "POST" })
  .inputValidator(z.object({ token, config: storeInput }))
  .handler(async ({ data }) => {
    const { requireAdmin } = await import("./catalog.server");
    const db = await requireAdmin(data.token);
    const c = data.config;
    const { error } = await db.from("store_settings").upsert({
      id: "lacasa-main-settings",
      store_name: c.name,
      tagline: c.tagline,
      whatsapp: c.whatsappNumber,
      shopee_store_url: c.shopeeStoreUrl,
      logo_url: c.logoUrl ?? null,
      primary_color: "#00C875",
      secondary_color: "#002619",
    });
    if (error) throw new Error("Não foi possível salvar as configurações.");
    return { ok: true };
  });

export const adminChangePin = createServerFn({ method: "POST" })
  .inputValidator(z.object({ token, currentPin: z.string().max(8), newPin: pinSchema }))
  .handler(async ({ data }) => {
    const { requireAdmin, changePin } = await import("./catalog.server");
    await requireAdmin(data.token);
    return changePin(data.currentPin, data.newPin);
  });
