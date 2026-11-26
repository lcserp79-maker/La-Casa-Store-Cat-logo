// Camada de serviços: hoje usa dados fictícios. No futuro, troque por chamadas ao backend
// (banco de dados, upload de imagens, pedidos via WhatsApp) sem alterar as telas.
import { mockCatalogs, mockProducts } from "@/data/mock";
import type { Catalog, CartItem, Product } from "@/types";

export const catalogService = {
  listCatalogs: (): Catalog[] => mockCatalogs,
  getCatalog: (slug: string): Catalog => mockCatalogs.find((c) => c.slug === slug) ?? mockCatalogs[0]!,
  listProducts: (): Product[] => mockProducts,
  // Futuro: montar mensagem e abrir https://wa.me/<numero>
  buildWhatsAppMessage: (items: CartItem[]) =>
    items.map((i) => `${i.quantity}x ${i.product.name}`).join("\n"),
};
