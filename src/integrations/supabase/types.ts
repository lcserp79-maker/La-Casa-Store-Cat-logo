export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      analytics_events: {
        Row: {
          catalog_id: string | null
          created_at: string
          event_type: string
          id: string
          platform: string | null
          product_id: string | null
        }
        Insert: {
          catalog_id?: string | null
          created_at?: string
          event_type: string
          id?: string
          platform?: string | null
          product_id?: string | null
        }
        Update: {
          catalog_id?: string | null
          created_at?: string
          event_type?: string
          id?: string
          platform?: string | null
          product_id?: string | null
        }
        Relationships: []
      }
      catalog_products: {
        Row: {
          catalog_id: string
          created_at: string
          display_order: number | null
          id: string
          is_featured_in_catalog: boolean | null
          product_id: string
        }
        Insert: {
          catalog_id: string
          created_at?: string
          display_order?: number | null
          id?: string
          is_featured_in_catalog?: boolean | null
          product_id: string
        }
        Update: {
          catalog_id?: string
          created_at?: string
          display_order?: number | null
          id?: string
          is_featured_in_catalog?: boolean | null
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "catalog_products_catalog_id_fkey"
            columns: ["catalog_id"]
            isOneToOne: false
            referencedRelation: "catalogs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "catalog_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      catalog_sections: {
        Row: {
          catalog_id: string
          created_at: string
          display_order: number
          id: string
          subtitle: string | null
          title: string
        }
        Insert: {
          catalog_id: string
          created_at?: string
          display_order?: number
          id?: string
          subtitle?: string | null
          title: string
        }
        Update: {
          catalog_id?: string
          created_at?: string
          display_order?: number
          id?: string
          subtitle?: string | null
          title?: string
        }
        Relationships: []
      }
      catalog_shares: {
        Row: {
          catalog_id: string
          id: string
          platform: string
          shared_at: string
        }
        Insert: {
          catalog_id: string
          id?: string
          platform: string
          shared_at?: string
        }
        Update: {
          catalog_id?: string
          id?: string
          platform?: string
          shared_at?: string
        }
        Relationships: []
      }
      catalog_views: {
        Row: {
          catalog_id: string
          device: string | null
          id: string
          referrer: string | null
          viewed_at: string
        }
        Insert: {
          catalog_id: string
          device?: string | null
          id?: string
          referrer?: string | null
          viewed_at?: string
        }
        Update: {
          catalog_id?: string
          device?: string | null
          id?: string
          referrer?: string | null
          viewed_at?: string
        }
        Relationships: []
      }
      catalogs: {
        Row: {
          banner_url: string | null
          cover_image: string | null
          created_at: string
          custom_css: string | null
          description: string | null
          featured_product_ids: string[] | null
          id: string
          instagram: string | null
          is_published: boolean | null
          logo_url: string | null
          name: string
          primary_color: string | null
          qr_code_url: string | null
          secondary_color: string | null
          shopee_store_url: string | null
          slug: string
          status: string | null
          template_id: string | null
          tiktok_store_url: string | null
          updated_at: string
          visual_settings: Json | null
          whatsapp: string
        }
        Insert: {
          banner_url?: string | null
          cover_image?: string | null
          created_at?: string
          custom_css?: string | null
          description?: string | null
          featured_product_ids?: string[] | null
          id?: string
          instagram?: string | null
          is_published?: boolean | null
          logo_url?: string | null
          name: string
          primary_color?: string | null
          qr_code_url?: string | null
          secondary_color?: string | null
          shopee_store_url?: string | null
          slug: string
          status?: string | null
          template_id?: string | null
          tiktok_store_url?: string | null
          updated_at?: string
          visual_settings?: Json | null
          whatsapp?: string
        }
        Update: {
          banner_url?: string | null
          cover_image?: string | null
          created_at?: string
          custom_css?: string | null
          description?: string | null
          featured_product_ids?: string[] | null
          id?: string
          instagram?: string | null
          is_published?: boolean | null
          logo_url?: string | null
          name?: string
          primary_color?: string | null
          qr_code_url?: string | null
          secondary_color?: string | null
          shopee_store_url?: string | null
          slug?: string
          status?: string | null
          template_id?: string | null
          tiktok_store_url?: string | null
          updated_at?: string
          visual_settings?: Json | null
          whatsapp?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          name: string
          order_index: number | null
          slug: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          name: string
          order_index?: number | null
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          name?: string
          order_index?: number | null
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      product_clicks: {
        Row: {
          channel: string
          clicked_at: string
          id: string
          product_id: string
        }
        Insert: {
          channel: string
          clicked_at?: string
          id?: string
          product_id: string
        }
        Update: {
          channel?: string
          clicked_at?: string
          id?: string
          product_id?: string
        }
        Relationships: []
      }
      product_images: {
        Row: {
          created_at: string
          display_order: number
          id: string
          image_url: string
          product_id: string
        }
        Insert: {
          created_at?: string
          display_order?: number
          id?: string
          image_url: string
          product_id: string
        }
        Update: {
          created_at?: string
          display_order?: number
          id?: string
          image_url?: string
          product_id?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          brand: string | null
          category: string
          category_id: string | null
          created_at: string
          description: string | null
          featured_marketplace: string | null
          id: string
          image_url: string
          images: string[] | null
          is_active: boolean | null
          is_featured: boolean | null
          name: string
          other_url: string | null
          price: number
          promotional_price: number | null
          promotional_tag: string | null
          shopee_clicks: number | null
          shopee_url: string | null
          short_description: string | null
          sku: string | null
          stock: number | null
          subcategory_id: string | null
          tiktok_clicks: number | null
          tiktok_url: string | null
          updated_at: string
          views: number | null
        }
        Insert: {
          brand?: string | null
          category?: string
          category_id?: string | null
          created_at?: string
          description?: string | null
          featured_marketplace?: string | null
          id?: string
          image_url?: string
          images?: string[] | null
          is_active?: boolean | null
          is_featured?: boolean | null
          name: string
          other_url?: string | null
          price?: number
          promotional_price?: number | null
          promotional_tag?: string | null
          shopee_clicks?: number | null
          shopee_url?: string | null
          short_description?: string | null
          sku?: string | null
          stock?: number | null
          subcategory_id?: string | null
          tiktok_clicks?: number | null
          tiktok_url?: string | null
          updated_at?: string
          views?: number | null
        }
        Update: {
          brand?: string | null
          category?: string
          category_id?: string | null
          created_at?: string
          description?: string | null
          featured_marketplace?: string | null
          id?: string
          image_url?: string
          images?: string[] | null
          is_active?: boolean | null
          is_featured?: boolean | null
          name?: string
          other_url?: string | null
          price?: number
          promotional_price?: number | null
          promotional_tag?: string | null
          shopee_clicks?: number | null
          shopee_url?: string | null
          short_description?: string | null
          sku?: string | null
          stock?: number | null
          subcategory_id?: string | null
          tiktok_clicks?: number | null
          tiktok_url?: string | null
          updated_at?: string
          views?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_subcategory_id_fkey"
            columns: ["subcategory_id"]
            isOneToOne: false
            referencedRelation: "subcategories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          role: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          role?: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      store_settings: {
        Row: {
          banner_url: string | null
          bio: string | null
          created_at: string
          email: string | null
          facebook: string | null
          id: string
          instagram: string | null
          logo_alt_url: string | null
          logo_url: string | null
          primary_color: string
          secondary_color: string
          shopee_store_url: string | null
          store_name: string
          tagline: string | null
          tiktok_store_url: string | null
          updated_at: string
          website: string | null
          whatsapp: string
        }
        Insert: {
          banner_url?: string | null
          bio?: string | null
          created_at?: string
          email?: string | null
          facebook?: string | null
          id?: string
          instagram?: string | null
          logo_alt_url?: string | null
          logo_url?: string | null
          primary_color?: string
          secondary_color?: string
          shopee_store_url?: string | null
          store_name?: string
          tagline?: string | null
          tiktok_store_url?: string | null
          updated_at?: string
          website?: string | null
          whatsapp?: string
        }
        Update: {
          banner_url?: string | null
          bio?: string | null
          created_at?: string
          email?: string | null
          facebook?: string | null
          id?: string
          instagram?: string | null
          logo_alt_url?: string | null
          logo_url?: string | null
          primary_color?: string
          secondary_color?: string
          shopee_store_url?: string | null
          store_name?: string
          tagline?: string | null
          tiktok_store_url?: string | null
          updated_at?: string
          website?: string | null
          whatsapp?: string
        }
        Relationships: []
      }
      subcategories: {
        Row: {
          category_id: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          order_index: number | null
          slug: string
          updated_at: string
        }
        Insert: {
          category_id: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          order_index?: number | null
          slug: string
          updated_at?: string
        }
        Update: {
          category_id?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          order_index?: number | null
          slug?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subcategories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
