export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      catalogs: {
        Row: {
          id: string;
          store_name: string;
          slug: string;
          description: string | null;
          whatsapp: string;
          primary_color: string | null;
          secondary_color: string | null;
          banner_url: string | null;
          logo_url: string | null;
          status: string;
          is_published: boolean;
          product_count: number | null;
          orders: number | null;
          views: number | null;
          shares: number | null;
          shopee_clicks: number | null;
          tiktok_clicks: number | null;
          shopee_store_url: string | null;
          tiktok_store_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_name: string;
          slug: string;
          description?: string | null;
          whatsapp: string;
          primary_color?: string | null;
          secondary_color?: string | null;
          banner_url?: string | null;
          logo_url?: string | null;
          status?: string;
          is_published?: boolean;
          product_count?: number | null;
          orders?: number | null;
          views?: number | null;
          shares?: number | null;
          shopee_clicks?: number | null;
          tiktok_clicks?: number | null;
          shopee_store_url?: string | null;
          tiktok_store_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_name?: string;
          slug?: string;
          description?: string | null;
          whatsapp?: string;
          primary_color?: string | null;
          secondary_color?: string | null;
          banner_url?: string | null;
          logo_url?: string | null;
          status?: string;
          is_published?: boolean;
          product_count?: number | null;
          orders?: number | null;
          views?: number | null;
          shares?: number | null;
          shopee_clicks?: number | null;
          tiktok_clicks?: number | null;
          shopee_store_url?: string | null;
          tiktok_store_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      products: {
        Row: {
          id: string;
          catalog_id: string | null;
          name: string;
          description: string;
          price: number;
          original_price: number | null;
          category: string;
          image: string;
          status: string;
          featured: boolean | null;
          shopee_url: string | null;
          tiktok_url: string | null;
          views: number | null;
          shopee_clicks: number | null;
          tiktok_clicks: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          catalog_id?: string | null;
          name: string;
          description: string;
          price: number;
          original_price?: number | null;
          category: string;
          image: string;
          status?: string;
          featured?: boolean | null;
          shopee_url?: string | null;
          tiktok_url?: string | null;
          views?: number | null;
          shopee_clicks?: number | null;
          tiktok_clicks?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          catalog_id?: string | null;
          name?: string;
          description?: string;
          price?: number;
          original_price?: number | null;
          category?: string;
          image?: string;
          status?: string;
          featured?: boolean | null;
          shopee_url?: string | null;
          tiktok_url?: string | null;
          views?: number | null;
          shopee_clicks?: number | null;
          tiktok_clicks?: number | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      analytics_events: {
        Row: {
          id: string;
          catalog_id: string | null;
          product_id: string | null;
          event_type: string;
          platform: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          catalog_id?: string | null;
          product_id?: string | null;
          event_type: string;
          platform?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          catalog_id?: string | null;
          product_id?: string | null;
          event_type?: string;
          platform?: string | null;
          created_at?: string;
        };
      };
    };
  };
}
