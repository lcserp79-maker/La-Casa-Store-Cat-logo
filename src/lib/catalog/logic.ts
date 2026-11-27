import type { CartItem, Product, QuickFilter } from "./types";

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export const formatBRL = (value: number) => brl.format(value).replace(/\u00a0/g, " ");

const round2 = (n: number) => Math.round(n * 100) / 100;

export const hasPromo = (p: Pick<Product, "price" | "promoPrice">) =>
  p.promoPrice !== undefined && p.promoPrice > 0 && p.promoPrice < p.price;

export const effectivePrice = (p: Pick<Product, "price" | "promoPrice">) =>
  hasPromo(p) ? (p.promoPrice as number) : p.price;

export const safeUrl = (url: string | undefined): string | undefined => {
  const value = url?.trim();
  if (!value) return undefined;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : undefined;
  } catch {
    return undefined;
  }
};

export const onlyDigits = (value: string) => value.replace(/\D/g, "");
export const isValidWhatsApp = (value: string) => /^\d{10,15}$/.test(onlyDigits(value));

export const buildWhatsAppUrl = (phone: string, text: string) =>
  `https://wa.me/${onlyDigits(phone)}?text=${encodeURIComponent(text)}`;

export const buildShareUrl = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;

/* ---------- Carrinho ---------- */

export const cartItemId = (productId: string, variation?: string) =>
  `${productId}::${variation ?? "padrao"}`;

export function addItem(
  cart: CartItem[],
  product: Product,
  variation?: string,
  quantity = 1,
): CartItem[] {
  const id = cartItemId(product.id, variation);
  if (cart.some((i) => i.id === id)) {
    return cart.map((i) => (i.id === id ? { ...i, quantity: i.quantity + quantity } : i));
  }
  return [
    ...cart,
    {
      id,
      productId: product.id,
      name: product.name,
      price: effectivePrice(product),
      imageUrl: product.imageUrl,
      selectedVariation: variation,
      quantity,
    },
  ];
}

export const changeQuantity = (cart: CartItem[], id: string, delta: number): CartItem[] =>
  cart
    .map((i) => (i.id === id ? { ...i, quantity: i.quantity + delta } : i))
    .filter((i) => i.quantity > 0);

export const removeItem = (cart: CartItem[], id: string) => cart.filter((i) => i.id !== id);
export const cartCount = (cart: CartItem[]) => cart.reduce((n, i) => n + i.quantity, 0);
export const cartTotal = (cart: CartItem[]) =>
  round2(cart.reduce((n, i) => n + i.price * i.quantity, 0));

export function reconcileCart(cart: CartItem[], products: Product[]): CartItem[] {
  const byId = new Map(products.filter((p) => p.isActive).map((p) => [p.id, p]));
  return cart.flatMap((item) => {
    const product = byId.get(item.productId);
    if (!product) return [];
    return [{ ...item, name: product.name, price: effectivePrice(product), imageUrl: product.imageUrl }];
  });
}

/* ---------- Mensagens Formatadas para WhatsApp ---------- */

const LINE = "━━━━━━━━━━━━━━━━━━━━━━━━━━━━";

export function buildOrderMessage(input: {
  storeName: string;
  cart: CartItem[];
  customerName?: string;
  notes?: string;
}): string {
  const name = input.customerName?.trim();
  const notes = input.notes?.trim();
  const lines: string[] = [`🛒 *NOVO PEDIDO - ${input.storeName.toUpperCase()}*`, LINE, ""];
  if (name) lines.push(`👤 *Cliente:* ${name}`);
  if (notes) lines.push(`📝 *Observações:* ${notes}`);
  if (name || notes) lines.push("");
  lines.push("📦 *ITENS DO PEDIDO:*");
  input.cart.forEach((item, index) => {
    const variation = item.selectedVariation ? ` [${item.selectedVariation}]` : "";
    lines.push(`${index + 1}. *${item.name}*${variation}`);
    lines.push(
      `   ↳ ${item.quantity}x ${formatBRL(item.price)} = *${formatBRL(round2(item.price * item.quantity))}*`,
    );
  });
  lines.push("", LINE, `💰 *VALOR TOTAL:* *${formatBRL(cartTotal(input.cart))}*`, LINE);
  lines.push("_Pedido gerado pelo Catálogo Digital La Casa Store_ ✨");
  return lines.join("\n");
}

export function buildProductQuestion(input: {
  storeName: string;
  product: Product;
  variation?: string;
  productUrl: string;
}): string {
  const { product, variation } = input;
  const lines = [
    `Olá, equipe ${input.storeName}! 👋`,
    `Gostaria de mais informações sobre o produto *${product.name}*${variation ? ` (${variation})` : ""}.`,
    `💵 Preço: ${formatBRL(effectivePrice(product))}`,
    `🔗 Link do produto: ${input.productUrl}`,
  ];
  return lines.join("\n");
}

export function buildOfferText(input: {
  storeName: string;
  product: Product;
  productUrl: string;
}): string {
  const { product } = input;
  const lines = [`✨ *OFERTA ESPECIAL - ${input.storeName.toUpperCase()}*`, "", `🏷️ *${product.name}*`];
  lines.push(`📂 Categoria: ${product.category}`);
  if (product.variations?.length) lines.push(`🎨 Opções: ${product.variations.join(", ")}`);
  lines.push(
    `💰 *Por apenas: ${formatBRL(effectivePrice(product))}*` +
      (hasPromo(product) ? ` _(De ${formatBRL(product.price)})_` : ""),
  );
  if (product.shopeePrice) lines.push(`🧡 *Preço na Shopee: ${formatBRL(product.shopeePrice)}*`);
  lines.push("");
  const shopee = safeUrl(product.shopeeUrl);
  if (shopee) lines.push(`🛒 *Compre na Shopee:* ${shopee}`);
  lines.push(`👉 *Veja no nosso catálogo:* ${input.productUrl}`, "", "📲 Chame no WhatsApp para garantir o seu com atendimento personalizado!");
  return lines.join("\n");
}

export const buildProductUrl = (origin: string, productId: string) =>
  `${origin}/?produto=${encodeURIComponent(productId)}`;

/* ---------- Filtros de Vitrine ---------- */

const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export function filterProducts(
  products: Product[],
  filters: { query: string; quick: QuickFilter; category: string | null },
): Product[] {
  const q = normalize(filters.query);
  return products.filter((p) => {
    if (!p.isActive) return false;
    if (filters.quick === "promocoes" && !p.isPromo) return false;
    if (filters.quick === "novidades" && !p.isNew) return false;
    if (filters.quick === "shopee" && !safeUrl(p.shopeeUrl)) return false;
    if (filters.category && p.category !== filters.category) return false;
    if (q && !normalize(p.name).includes(q) && !normalize(p.category).includes(q)) return false;
    return true;
  });
}

export const listCategories = (products: Product[]) =>
  Array.from(new Set(products.filter((p) => p.isActive).map((p) => p.category))).sort((a, b) =>
    a.localeCompare(b, "pt-BR"),
  );

export const parseVariations = (raw: string) =>
  Array.from(
    new Set(
      raw
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean),
    ),
  );

export function parsePrice(raw: string): number | undefined {
  const cleaned = raw.replace(/[R$\s]/g, "");
  if (!cleaned) return undefined;
  const normalized = cleaned.includes(",") ? cleaned.replace(/\./g, "").replace(",", ".") : cleaned;
  if (!/^\d+(\.\d+)?$/.test(normalized)) return undefined;
  return round2(Number(normalized));
}

export const priceToInput = (value: number | undefined) =>
  value === undefined ? "" : value.toFixed(2).replace(".", ",");
