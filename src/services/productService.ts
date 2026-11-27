import { supabase } from "@/lib/supabase";
import type { Product, ProductFilters, PaginatedResult } from "@/types";

export const productService = {
  async listProducts(filters: ProductFilters = {}): Promise<PaginatedResult<Product>> {
    const page = filters.page && filters.page > 0 ? filters.page : 1;
    const pageSize = filters.pageSize && filters.pageSize > 0 ? filters.pageSize : 12;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    try {
      let query = supabase
        .from("products")
        .select("*, categories:category_id(name), catalog_products(catalog_id)", { count: "exact" });

      if (filters.search && filters.search.trim() !== "") {
        const term = `%${filters.search.trim()}%`;
        query = query.or(`name.ilike.${term},sku.ilike.${term},brand.ilike.${term},description.ilike.${term}`);
      }

      if (filters.categoryId && filters.categoryId !== "todas") {
        query = query.eq("category_id", filters.categoryId);
      }

      if (filters.status && filters.status !== "todos") {
        query = query.eq("is_active", filters.status === "ativo");
      }

      if (filters.catalogId) {
        const { data: rels } = await supabase
          .from("catalog_products")
          .select("product_id")
          .eq("catalog_id", filters.catalogId);

        const productIds = (rels || []).map((r) => r.product_id);
        if (productIds.length > 0) {
          query = query.in("id", productIds);
        } else {
          return { data: [], total: 0, page, pageSize, totalPages: 0 };
        }
      }

      switch (filters.sortBy) {
        case "name_asc":
          query = query.order("name", { ascending: true });
          break;
        case "name_desc":
          query = query.order("name", { ascending: false });
          break;
        case "price_asc":
          query = query.order("price", { ascending: true });
          break;
        case "price_desc":
          query = query.order("price", { ascending: false });
          break;
        case "newest":
        default:
          query = query.order("created_at", { ascending: false });
          break;
      }

      query = query.range(from, to);

      const { data, error, count } = await query;
      if (error || !data) {
        return { data: [], total: 0, page, pageSize, totalPages: 0 };
      }

      const total = count ?? data.length;
      const totalPages = Math.ceil(total / pageSize);

      const mapped: Product[] = data.map((item: any) => {
        const imagesList = Array.isArray(item.images) && item.images.length > 0
          ? item.images
          : item.image_url
          ? [item.image_url]
          : [];

        const assignedCatalogIds = Array.isArray(item.catalog_products)
          ? item.catalog_products.map((cp: any) => cp.catalog_id)
          : [];

        return {
          id: item.id,
          sku: item.sku || undefined,
          name: item.name,
          shortDescription: item.short_description || undefined,
          description: item.description || "",
          brand: item.brand || "La Casa Store",
          price: Number(item.price),
          promotionalPrice: item.promotional_price ? Number(item.promotional_price) : undefined,
          categoryId: item.category_id || undefined,
          subcategoryId: item.subcategory_id || undefined,
          category: item.categories?.name || item.category || "Geral",
          imageUrl: imagesList[0] || "",
          images: imagesList,
          shopeeUrl: item.shopee_url || undefined,
          tiktokUrl: item.tiktok_url || undefined,
          otherUrl: item.other_url || undefined,
          stock: item.stock ?? 0,
          status: item.is_active ? "ativo" : "inativo",
          isActive: item.is_active ?? true,
          isFeatured: item.is_featured ?? false,
          views: item.views ?? 0,
          shopeeClicks: item.shopee_clicks ?? 0,
          tiktokClicks: item.tiktok_clicks ?? 0,
          catalogIds: assignedCatalogIds,
          createdAt: item.created_at,
          updatedAt: item.updated_at,
        };
      });

      return { data: mapped, total, page, pageSize, totalPages };
    } catch {
      return { data: [], total: 0, page, pageSize, totalPages: 0 };
    }
  },

  async getProductById(id: string): Promise<Product | null> {
    const { data, error } = await supabase
      .from("products")
      .select("*, categories:category_id(name), catalog_products(catalog_id)")
      .eq("id", id)
      .single();

    if (error || !data) return null;

    const imagesList = Array.isArray(data.images) && data.images.length > 0
      ? data.images
      : data.image_url
      ? [data.image_url]
      : [];

    const assignedCatalogIds = Array.isArray(data.catalog_products)
      ? data.catalog_products.map((cp: any) => cp.catalog_id)
      : [];

    return {
      id: data.id,
      sku: data.sku || undefined,
      name: data.name,
      shortDescription: data.short_description || undefined,
      description: data.description || "",
      brand: data.brand || "La Casa Store",
      price: Number(data.price),
      promotionalPrice: data.promotional_price ? Number(data.promotional_price) : undefined,
      categoryId: data.category_id || undefined,
      subcategoryId: data.subcategory_id || undefined,
      category: data.categories?.name || data.category || "Geral",
      imageUrl: imagesList[0] || "",
      images: imagesList,
      shopeeUrl: data.shopee_url || undefined,
      tiktokUrl: data.tiktok_url || undefined,
      otherUrl: data.other_url || undefined,
      stock: data.stock ?? 0,
      status: data.is_active ? "ativo" : "inativo",
      isActive: data.is_active ?? true,
      isFeatured: data.is_featured ?? false,
      views: data.views ?? 0,
      shopeeClicks: data.shopee_clicks ?? 0,
      tiktokClicks: data.tiktok_clicks ?? 0,
      catalogIds: assignedCatalogIds,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  },

  async saveProduct(product: Partial<Product>, targetCatalogIds?: string[]): Promise<Product> {
    const imagesArray = product.images && product.images.length > 0
      ? product.images
      : product.imageUrl
      ? [product.imageUrl]
      : [];

    const payload: any = {
      name: product.name,
      sku: product.sku || null,
      short_description: product.shortDescription || null,
      description: product.description || "",
      brand: product.brand || "La Casa Store",
      price: product.price ?? 0,
      promotional_price: product.promotionalPrice || null,
      category_id: product.categoryId || null,
      subcategory_id: product.subcategoryId || null,
      category: product.category || "Geral",
      image_url: imagesArray[0] || "",
      images: imagesArray,
      shopee_url: product.shopeeUrl || null,
      tiktok_url: product.tiktokUrl || null,
      other_url: product.otherUrl || null,
      stock: product.stock ?? 0,
      is_active: product.isActive !== undefined ? product.isActive : product.status !== "inativo",
      is_featured: product.isFeatured ?? false,
      updated_at: new Date().toISOString(),
    };

    let productId = product.id;

    if (productId) {
      const { error } = await supabase.from("products").update(payload).eq("id", productId);
      if (error) throw new Error(`Erro ao atualizar produto: ${error.message}`);
    } else {
      const { data, error } = await supabase.from("products").insert([payload]).select().single();
      if (error) throw new Error(`Erro ao cadastrar produto: ${error.message}`);
      productId = data.id;
    }

    if (targetCatalogIds && productId) {
      await supabase.from("catalog_products").delete().eq("product_id", productId);

      if (targetCatalogIds.length > 0) {
        const relations = targetCatalogIds.map((catId, index) => ({
          catalog_id: catId,
          product_id: productId,
          display_order: index,
        }));
        await supabase.from("catalog_products").insert(relations);
      }
    }

    const saved = await this.getProductById(productId!);
    if (!saved) throw new Error("Erro ao recuperar o produto salvo.");
    return saved;
  },

  async duplicateProduct(id: string): Promise<Product> {
    const original = await this.getProductById(id);
    if (!original) throw new Error("Produto original não encontrado.");

    const newSku = original.sku ? `${original.sku}-COPIA` : `SKU-${Date.now().toString().slice(-6)}`;
    const newName = `${original.name} (Cópia)`;

    return this.saveProduct(
      {
        ...original,
        id: undefined,
        name: newName,
        sku: newSku,
        createdAt: undefined,
        updatedAt: undefined,
      },
      original.catalogIds
    );
  },

  async deleteProduct(id: string): Promise<void> {
    await supabase.from("catalog_products").delete().eq("product_id", id);
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) throw new Error(`Erro ao excluir produto: ${error.message}`);
  },

  // Aliases de compatibilidade
  async getAll(filters?: ProductFilters): Promise<Product[]> {
    const res = await this.listProducts(filters);
    return res.data;
  },

  async create(product: Partial<Product>, targetCatalogIds?: string[]): Promise<Product> {
    return this.saveProduct(product, targetCatalogIds);
  },

  async update(id: string, product: Partial<Product>, targetCatalogIds?: string[]): Promise<Product> {
    return this.saveProduct({ ...product, id }, targetCatalogIds);
  },

  async delete(id: string): Promise<void> {
    return this.deleteProduct(id);
  },
};
