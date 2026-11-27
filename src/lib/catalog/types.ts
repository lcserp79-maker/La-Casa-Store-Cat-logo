import { z } from "zod";

export const productSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  category: z.string().min(1),
  price: z.number().nonnegative(),
  promoPrice: z.number().positive().optional(),
  shopeePrice: z.number().positive().optional(),
  imageUrl: z.string(),
  shopeeUrl: z.string().optional(),
  variations: z.array(z.string()).optional(),
  isActive: z.boolean(),
  isPromo: z.boolean(),
  isNew: z.boolean(),
  description: z.string().optional(),
});
export type Product = z.infer<typeof productSchema>;

export const cartItemSchema = z.object({
  id: z.string().min(1),
  productId: z.string().min(1),
  name: z.string(),
  price: z.number().nonnegative(),
  imageUrl: z.string(),
  selectedVariation: z.string().optional(),
  quantity: z.number().int().positive(),
});
export type CartItem = z.infer<typeof cartItemSchema>;

export const storeConfigSchema = z.object({
  name: z.string().min(1),
  tagline: z.string(),
  whatsappNumber: z.string(),
  shopeeStoreUrl: z.string(),
  logoUrl: z.string().optional(),
});
export type StoreConfig = z.infer<typeof storeConfigSchema>;

export type QuickFilter = "todos" | "promocoes" | "novidades" | "shopee";

/** PIN padrão de fábrica caso ainda não tenha sido redefinido */
export const DEFAULT_ADMIN_PIN = "1234";
export const pinSchema = z.string().regex(/^\d{4,8}$/);
