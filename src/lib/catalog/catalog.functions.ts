import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { productDraftSchema, storeConfigSchema, type Product, type StoreConfig } from "./types";

const token = z.string().min(1);

export const getCatalog = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ products: Product[]; config: StoreConfig }> => {
    const { publicClient, toProduct, toConfig } = await import("./catalog.server");
    const db = publicClient();
    const [products, settings] = await Promise.all([
      db.from("products").select("*").eq("is_active", true).order("created_at", { ascending: false }).limit(1000),
      db.from("store_settings").select("*").limit(1).maybeSingle(),
    ]);

    const fallbackConfig: StoreConfig = {
      name: "La Casa Store",
      tagline: "Catálogos Digitais & Decoração Premium para o Seu Lar",
      whatsappNumber: "5532999999999",
      shopeeStoreUrl: "https://shopee.com.br",
      logoUrl: "/logo.png",
    };

    return {
      products: products.data ? products.data.map(toProduct) : [],
      config: settings.data ? toConfig(settings.data) : fallbackConfig,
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
    const { requireAdmin, supabaseAdmin, toProduct } = await import("./catalog.server");
    await requireAdmin(data.token);
    const { data: rows, error } = await supabaseAdmin
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return rows.map(toProduct);
  });

export const adminSaveProduct = createServerFn({ method: "POST" })
  .inputValidator(z.object({ token, product: productDraftSchema }))
  .handler(async ({ data }): Promise<Product> => {
    const { requireAdmin, supabaseAdmin, toProduct, toProductRow } = await import("./catalog.server");
    await requireAdmin(data.token);
    const row = toProductRow(data.product);

    if (data.product.id) {
      const { data: updated, error } = await supabaseAdmin
        .from("products")
        .update(row)
        .eq("id", data.product.id)
        .select()
        .single();
      if (error) throw error;
      return toProduct(updated);
    }

    const { data: inserted, error } = await supabaseAdmin
      .from("products")
      .insert(row)
      .select()
      .single();
    if (error) throw error;
    return toProduct(inserted);
  });

export const adminSetProductActive = createServerFn({ method: "POST" })
  .inputValidator(z.object({ token, id: z.string(), isActive: z.boolean() }))
  .handler(async ({ data }) => {
    const { requireAdmin, supabaseAdmin } = await import("./catalog.server");
    await requireAdmin(data.token);
    const { error } = await supabaseAdmin.from("products").update({ is_active: data.isActive }).eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

export const adminDeleteProduct = createServerFn({ method: "POST" })
  .inputValidator(z.object({ token, id: z.string() }))
  .handler(async ({ data }) => {
    const { requireAdmin, supabaseAdmin } = await import("./catalog.server");
    await requireAdmin(data.token);
    const { error } = await supabaseAdmin.from("products").delete().eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

export const adminRestoreSamples = createServerFn({ method: "POST" })
  .inputValidator(z.object({ token }))
  .handler(async ({ data }) => {
    const { requireAdmin } = await import("./catalog.server");
    await requireAdmin(data.token);
    return { ok: true };
  });

export const adminUpdateStore = createServerFn({ method: "POST" })
  .inputValidator(z.object({ token, config: storeConfigSchema }))
  .handler(async ({ data }) => {
    const { requireAdmin, supabaseAdmin } = await import("./catalog.server");
    await requireAdmin(data.token);
    const updatePayload = {
      store_name: data.config.name,
      tagline: data.config.tagline,
      whatsapp: data.config.whatsappNumber,
      shopee_store_url: data.config.shopeeStoreUrl,
      logo_url: data.config.logoUrl ?? null,
    };
    const { error } = await supabaseAdmin.from("store_settings").update(updatePayload as any).neq("id", "none");
    if (error) throw error;
    return { ok: true };
  });

export const adminChangePin = createServerFn({ method: "POST" })
  .inputValidator(z.object({ token, currentPin: z.string(), newPin: z.string().min(4).max(8) }))
  .handler(async ({ data }) => {
    const { requireAdmin, changePin } = await import("./catalog.server");
    await requireAdmin(data.token);
    return changePin(data.currentPin, data.newPin);
  });
