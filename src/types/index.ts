export type ProductStatus = "ativo" | "esgotado";

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  status: ProductStatus;
}

export interface Catalog {
  id: string;
  storeName: string;
  slug: string;
  whatsapp: string;
  primaryColor: string;
  logo?: string;
  productCount: number;
  orders: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
