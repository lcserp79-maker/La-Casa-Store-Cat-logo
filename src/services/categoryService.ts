import { supabase } from "@/lib/supabase";
import type { Category, Subcategory } from "@/types";

export const categoryService = {
  async listCategories(): Promise<Category[]> {
    try {
      const { data: categories, error } = await supabase
        .from("categories")
        .select("*, products:products(count)")
        .order("order_index", { ascending: true });

      if (error || !categories) return [];

      return categories.map((cat: any) => ({
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description || undefined,
        imageUrl: cat.image_url || undefined,
        orderIndex: cat.order_index ?? 0,
        isActive: cat.is_active ?? true,
        productCount: Array.isArray(cat.products) && cat.products[0] ? cat.products[0].count : 0,
        createdAt: cat.created_at,
        updatedAt: cat.updated_at,
      }));
    } catch {
      return [];
    }
  },

  async listSubcategories(categoryId?: string): Promise<Subcategory[]> {
    try {
      let query = supabase.from("subcategories").select("*").order("order_index", { ascending: true });

      if (categoryId) {
        query = query.eq("category_id", categoryId);
      }

      const { data, error } = await query;
      if (error || !data) return [];

      return data.map((sub: any) => ({
        id: sub.id,
        categoryId: sub.category_id,
        name: sub.name,
        slug: sub.slug,
        description: sub.description || undefined,
        orderIndex: sub.order_index ?? 0,
        isActive: sub.is_active ?? true,
        createdAt: sub.created_at,
        updatedAt: sub.updated_at,
      }));
    } catch {
      return [];
    }
  },

  async saveCategory(category: Partial<Category>): Promise<Category> {
    const payload = {
      name: category.name,
      slug:
        category.slug ||
        category.name?.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""),
      description: category.description || null,
      image_url: category.imageUrl || null,
      order_index: category.orderIndex ?? 0,
      is_active: category.isActive ?? true,
      updated_at: new Date().toISOString(),
    };

    if (category.id) {
      const { data, error } = await supabase
        .from("categories")
        .update(payload)
        .eq("id", category.id)
        .select()
        .single();

      if (error) throw new Error(`Erro ao atualizar categoria: ${error.message}`);
      return {
        id: data.id,
        name: data.name,
        slug: data.slug,
        description: data.description || undefined,
        imageUrl: data.image_url || undefined,
        orderIndex: data.order_index,
        isActive: data.is_active,
      };
    } else {
      const { data, error } = await supabase.from("categories").insert([payload]).select().single();

      if (error) throw new Error(`Erro ao criar categoria: ${error.message}`);
      return {
        id: data.id,
        name: data.name,
        slug: data.slug,
        description: data.description || undefined,
        imageUrl: data.image_url || undefined,
        orderIndex: data.order_index,
        isActive: data.is_active,
      };
    }
  },

  async deleteCategory(id: string): Promise<void> {
    const { count, error: countError } = await supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("category_id", id);

    if (countError) throw new Error(countError.message);

    if (count && count > 0) {
      throw new Error(
        `Não é possível excluir esta categoria porque existem ${count} produto(s) vinculado(s) a ela. Mova os produtos para outra categoria primeiro.`
      );
    }

    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) throw new Error(`Erro ao excluir categoria: ${error.message}`);
  },

  async reorderCategories(orderedIds: string[]): Promise<void> {
    const updates = orderedIds.map((id, index) =>
      supabase.from("categories").update({ order_index: index }).eq("id", id)
    );
    await Promise.all(updates);
  },

  // Aliases de compatibilidade
  async getAll(): Promise<Category[]> {
    return this.listCategories();
  },

  async create(category: Partial<Category>): Promise<Category> {
    return this.saveCategory(category);
  },

  async update(id: string, category: Partial<Category>): Promise<Category> {
    return this.saveCategory({ ...category, id });
  },

  async delete(id: string): Promise<void> {
    return this.deleteCategory(id);
  },
};
