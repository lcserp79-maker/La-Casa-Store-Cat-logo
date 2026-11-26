export type ProductStatus = "ativo" | "esgotado";

export interface Product {
  id: string;
  catalogId?: string | undefined;
  name: string;
  description: string;
  price: number;
  originalPrice?: number | undefined;
  category: string;
  image: string;
  status: ProductStatus;
  featured?: boolean | undefined;
  shopeeUrl?: string | undefined;
  tiktokUrl?: string | undefined;
  views?: number | undefined;
  shopeeClicks?: number | undefined;
  tiktokClicks?: number | undefined;
  createdAt?: string | undefined;
}

export type CatalogStatus = "publicado" | "rascunho";

export interface Catalog {
  id: string;
  storeName: string;
  slug: string;
  description?: string | undefined;
  whatsapp: string;
  primaryColor: string;
  secondaryColor?: string | undefined;
  bannerUrl?: string | undefined;
  logo?: string | undefined;
  status: CatalogStatus;
  isPublished: boolean;
  productCount: number;
  orders: number;
  views: number;
  shares: number;
  shopeeClicks: number;
  tiktokClicks: number;
  shopeeStoreUrl?: string | undefined;
  tiktokStoreUrl?: string | undefined;
  instagram?: string | undefined;
  createdAt?: string | undefined;
}

export interface CartItem {
  product: Product;
  quantity: number;
  notes?: string | undefined;
}

export type EventType = "view" | "share" | "shopee_click" | "tiktok_click" | "whatsapp_order";

export interface AnalyticsEvent {
  id: string;
  catalogId?: string | undefined;
  productId?: string | undefined;
  type: EventType;
  platform?: "web" | "mobile" | undefined;
  createdAt: string;
}

export interface KPIStats {
  totalProducts: number;
  activeProducts: number;
  totalCatalogs: number;
  publishedCatalogs: number;
  totalViews: number;
  totalShares: number;
  shopeeClicks: number;
  tiktokClicks: number;
}

export type DateFilter = "today" | "7d" | "30d" | "month" | "all";

export interface TopProductMetric {
  id: string;
  name: string;
  category: string;
  image: string;
  price: number;
  views: number;
  shopeeClicks: number;
  tiktokClicks: number;
  conversionRate: number;
}

export interface ActivityLog {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  iconType: "catalog" | "product" | "shopee" | "tiktok" | "share" | "order";
  tone: "green" | "cyan" | "gold" | "red";
}

export interface AccessTimelinePoint {
  date: string;
  visualizacoes: number;
  cliquesShopee: number;
  cliquesTikTok: number;
  compartilhamentos: number;
}
