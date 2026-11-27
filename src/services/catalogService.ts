import { supabase } from "@/lib/supabase";
import { initialCatalogs, initialProducts } from "@/data/mock";
import type { Catalog, Product, CartItem, EventType } from "@/types";

const CATALOGS_KEY = "lacasa_catalogs_v2";
const PRODUCTS_KEY = "lacasa_products_v2";

function getStored<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const item = localStorage.getItem(key);
    return item ? (JSON.parse(item) as T) : fallback;
  } catch {
    return fallback;
  }
}

function setStored<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error("Erro ao salvar no localStorage", err);
  }
}

export const catalogService = {
  listCatalogsSync(): Catalog[] {
    return getStored<Catalog[]>(CATALOGS_KEY, initialCatalogs);
  },

  async listCatalogs(): Promise<Catalog[]> {
    try {
      const { data, error } = await supabase
        .from("catalogs")
        .select("*")
        .order("created_at", { ascending: false });

      if (error || !data || data.length === 0) {
        return this.listCatalogsSync();
      }

      const mapped: Catalog[] = (data as any[]).map((row) => ({
        id: row.id,
        storeName: row.store_name,
        slug: row.slug,
        description: row.description || undefined,
        whatsapp: row.whatsapp,
        primaryColor: row.primary_color || "#00C875",
        secondaryColor: row.secondary_color || "#002619",
        bannerUrl: row.banner_url || undefined,
        logo: row.logo_url || undefined,
        status: (row.status as any) || "publicado",
        isPublished: row.is_published,
        productCount: row.product_count || 0,
        orders: row.orders || 0,
        views: row.views || 0,
        shares: row.shares || 0,
        shopeeClicks: row.shopee_clicks || 0,
        tiktokClicks: row.tiktok_clicks || 0,
        shopeeStoreUrl: row.shopee_store_url || undefined,
        tiktokStoreUrl: row.tiktok_store_url || undefined,
        createdAt: row.created_at,
      }));

      setStored(CATALOGS_KEY, mapped);
      return mapped;
    } catch {
      return this.listCatalogsSync();
    }
  },

  getCatalogSync(slug: string): Catalog {
    const catalogs = this.listCatalogsSync();
    return catalogs.find((c) => c.slug === slug) ?? catalogs[0] ?? initialCatalogs[0]!;
  },

  async getCatalog(slug: string): Promise<Catalog> {
    try {
      const { data, error } = await supabase
        .from("catalogs")
        .select("*")
        .eq("slug", slug)
        .single();

      if (error || !data) {
        return this.getCatalogSync(slug);
      }

      const row = data as any;
      return {
        id: row.id,
        storeName: row.store_name,
        slug: row.slug,
        description: row.description || undefined,
        whatsapp: row.whatsapp,
        primaryColor: row.primary_color || "#00C875",
        secondaryColor: row.secondary_color || "#002619",
        bannerUrl: row.banner_url || undefined,
        logo: row.logo_url || undefined,
        status: (row.status as any) || "publicado",
        isPublished: row.is_published,
        productCount: row.product_count || 0,
        orders: row.orders || 0,
        views: row.views || 0,
        shares: row.shares || 0,
        shopeeClicks: row.shopee_clicks || 0,
        tiktokClicks: row.tiktok_clicks || 0,
        shopeeStoreUrl: row.shopee_store_url || undefined,
        tiktokStoreUrl: row.tiktok_store_url || undefined,
        createdAt: row.created_at,
      };
    } catch {
      return this.getCatalogSync(slug);
    }
  },

  async saveCatalog(catalog: Partial<Catalog> & { slug: string }): Promise<Catalog> {
    const current = this.listCatalogsSync();
    const existingIndex = current.findIndex((c) => c.slug === catalog.slug || c.id === catalog.id);

    let updatedCatalog: Catalog;

    if (existingIndex >= 0 && current[existingIndex]) {
      updatedCatalog = {
        ...current[existingIndex],
        ...catalog,
      } as Catalog;
      current[existingIndex] = updatedCatalog;
    } else {
      updatedCatalog = {
        id: catalog.id || crypto.randomUUID(),
        storeName: catalog.storeName || "Novo Catálogo",
        slug: catalog.slug,
        description: catalog.description || "",
        whatsapp: catalog.whatsapp || "(11) 99999-0000",
        primaryColor: catalog.primaryColor || "#00C875",
        secondaryColor: catalog.secondaryColor || "#002619",
        bannerUrl: catalog.bannerUrl || undefined,
        logo: catalog.logo || undefined,
        status: catalog.status || "publicado",
        isPublished: catalog.isPublished ?? true,
        productCount: catalog.productCount || 0,
        orders: catalog.orders || 0,
        views: catalog.views || 0,
        shares: catalog.shares || 0,
        shopeeClicks: catalog.shopeeClicks || 0,
        tiktokClicks: catalog.tiktokClicks || 0,
        shopeeStoreUrl: catalog.shopeeStoreUrl || undefined,
        tiktokStoreUrl: catalog.tiktokStoreUrl || undefined,
        createdAt: new Date().toISOString(),
      };
      current.unshift(updatedCatalog);
    }

    setStored(CATALOGS_KEY, current);

    try {
      await (supabase.from("catalogs") as any).upsert({
        id: updatedCatalog.id,
        store_name: updatedCatalog.storeName,
        slug: updatedCatalog.slug,
        description: updatedCatalog.description || null,
        whatsapp: updatedCatalog.whatsapp,
        primary_color: updatedCatalog.primaryColor,
        secondary_color: updatedCatalog.secondaryColor || null,
        banner_url: updatedCatalog.bannerUrl || null,
        logo_url: updatedCatalog.logo || null,
        status: updatedCatalog.status,
        is_published: updatedCatalog.isPublished,
        product_count: updatedCatalog.productCount,
        orders: updatedCatalog.orders,
        views: updatedCatalog.views,
        shares: updatedCatalog.shares,
        shopee_clicks: updatedCatalog.shopeeClicks,
        tiktok_clicks: updatedCatalog.tiktokClicks,
        shopee_store_url: updatedCatalog.shopeeStoreUrl || null,
        tiktok_store_url: updatedCatalog.tiktokStoreUrl || null,
      });
    } catch (e) {
      console.warn("Supabase sync warning (fallback ativo):", e);
    }

    return updatedCatalog;
  },

  listProductsSync(): Product[] {
    return getStored<Product[]>(PRODUCTS_KEY, initialProducts);
  },

  async listProducts(): Promise<Product[]> {
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      if (error || !data || data.length === 0) {
        return this.listProductsSync();
      }

      const mapped: Product[] = (data as any[]).map((row) => ({
        id: row.id,
        catalogId: row.catalog_id || undefined,
        name: row.name,
        description: row.description || "",
        price: Number(row.price),
        originalPrice: row.original_price ? Number(row.original_price) : undefined,
        category: row.category,
        image: row.image,
        status: (row.status as any) || "ativo",
        featured: Boolean(row.featured),
        shopeeUrl: row.shopee_url || undefined,
        tiktokUrl: row.tiktok_url || undefined,
        views: row.views || 0,
        shopeeClicks: row.shopee_clicks || 0,
        tiktokClicks: row.tiktok_clicks || 0,
        createdAt: row.created_at,
      }));

      setStored(PRODUCTS_KEY, mapped);
      return mapped;
    } catch {
      return this.listProductsSync();
    }
  },

  async saveProduct(product: Omit<Product, "id"> & { id?: string | undefined }): Promise<Product> {
    const current = this.listProductsSync();
    const id = product.id || crypto.randomUUID();
    const existingIndex = current.findIndex((p) => p.id === id);

    const fullProduct: Product = {
      ...product,
      id,
      createdAt: product.createdAt || new Date().toISOString(),
      views: product.views || 0,
      shopeeClicks: product.shopeeClicks || 0,
      tiktokClicks: product.tiktokClicks || 0,
    };

    if (existingIndex >= 0) {
      current[existingIndex] = fullProduct;
    } else {
      current.unshift(fullProduct);
    }

    setStored(PRODUCTS_KEY, current);

    try {
      await (supabase.from("products") as any).upsert({
        id: fullProduct.id,
        catalog_id: fullProduct.catalogId || null,
        name: fullProduct.name,
        description: fullProduct.description,
        price: fullProduct.price,
        original_price: fullProduct.originalPrice || null,
        category: fullProduct.category,
        image: fullProduct.image,
        status: fullProduct.status,
        featured: !!fullProduct.featured,
        shopee_url: fullProduct.shopeeUrl || null,
        tiktok_url: fullProduct.tiktokUrl || null,
        views: fullProduct.views || 0,
        shopee_clicks: fullProduct.shopeeClicks || 0,
        tiktok_clicks: fullProduct.tiktokClicks || 0,
      });
    } catch (e) {
      console.warn("Supabase sync warning (fallback ativo):", e);
    }

    return fullProduct;
  },

  async deleteProduct(id: string): Promise<void> {
    const current = this.listProductsSync().filter((p) => p.id !== id);
    setStored(PRODUCTS_KEY, current);

    try {
      await supabase.from("products").delete().eq("id", id);
    } catch (e) {
      console.warn("Supabase delete warning:", e);
    }
  },

  async trackEvent(type: EventType, catalogId?: string | undefined, productId?: string | undefined): Promise<void> {
    if (productId) {
      const products = this.listProductsSync();
      const prod = products.find((p) => p.id === productId);
      if (prod) {
        if (type === "view") prod.views = (prod.views || 0) + 1;
        if (type === "shopee_click") prod.shopeeClicks = (prod.shopeeClicks || 0) + 1;
        if (type === "tiktok_click") prod.tiktokClicks = (prod.tiktokClicks || 0) + 1;
        setStored(PRODUCTS_KEY, products);
      }
    }

    if (catalogId) {
      const catalogs = this.listCatalogsSync();
      const cat = catalogs.find((c) => c.id === catalogId || c.slug === catalogId);
      if (cat) {
        if (type === "view") cat.views = (cat.views || 0) + 1;
        if (type === "share") cat.shares = (cat.shares || 0) + 1;
        if (type === "shopee_click") cat.shopeeClicks = (cat.shopeeClicks || 0) + 1;
        if (type === "tiktok_click") cat.tiktokClicks = (cat.tiktokClicks || 0) + 1;
        if (type === "whatsapp_order") cat.orders = (cat.orders || 0) + 1;
        setStored(CATALOGS_KEY, catalogs);
      }
    }

    try {
      await (supabase.from("analytics_events") as any).insert({
        event_type: type,
        catalog_id: catalogId || null,
        product_id: productId || null,
        platform: typeof window !== "undefined" && window.innerWidth < 768 ? "mobile" : "web",
      });
    } catch {
      // Fallback
    }
  },

  buildWhatsAppMessage(items: CartItem[], catalogName = "La Casa Store"): string {
    const header = `*NOVO PEDIDO — ${catalogName.toUpperCase()}*\n`;
    const separator = "--------------------------------\n";
    const body = items
      .map(
        (i) =>
          `• *${i.quantity}x* ${i.product.name}\n  Valor: ${(i.product.price * i.quantity).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}${i.notes ? `\n  Obs: _${i.notes}_` : ""}`
      )
      .join("\n\n");

    const total = items.reduce((s, i) => s + i.quantity * i.product.price, 0);
    const footer = `\n\n${separator}*TOTAL DO PEDIDO:* ${total.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}\n\nOlá, gostaria de confirmar este pedido e combinar a entrega/pagamento!`;

    return encodeURIComponent(header + separator + body + footer);
  },
};
