import type { Product, StoreConfig } from "./types";

export const initialStoreConfig: StoreConfig = {
  name: "La Casa Store",
  tagline: "Móveis e Decoração com Design Sofisticado para o Seu Lar",
  whatsappNumber: "5532999999999",
  shopeeStoreUrl: "https://shopee.com.br",
  logoUrl: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=200&auto=format&fit=crop&q=80"
};

export const initialProducts: Product[] = [
  {
    id: "prod-1",
    name: "Mesa de Cabeceira Retrô com Gaveta e Nicho",
    category: "Quarto",
    price: 219.90,
    promoPrice: 189.90,
    shopeePrice: 179.90,
    imageUrl: "https://images.unsplash.com/photo-1532372320572-cda25653a26d?w=800&auto=format&fit=crop&q=80",
    shopeeUrl: "https://shopee.com.br",
    variations: ["Cinamomo / Off-White", "Preto Fosco", "Freijó / Grafite"],
    isActive: true,
    isPromo: true,
    isNew: false,
    description: "Compacta, charmosa e resistente. Pés palito em madeira maciça e acabamento acetinado de alta qualidade."
  },
  {
    id: "prod-2",
    name: "Poltrona Decorativa Costela com Puff em Couro Eco",
    category: "Sala de Estar",
    price: 799.00,
    promoPrice: 689.00,
    shopeePrice: 659.00,
    imageUrl: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=800&auto=format&fit=crop&q=80",
    shopeeUrl: "https://shopee.com.br",
    variations: ["Caramelo", "Preto", "Off-White", "Marrom Café"],
    isActive: true,
    isPromo: true,
    isNew: true,
    description: "Ícone do design moderno. Estrutura multilaminada ergonômica e almofadas preenchidas com fibra siliconada."
  },
  {
    id: "prod-3",
    name: "Luminária de Chão Minimalista Nórdica LED",
    category: "Decoração",
    price: 249.90,
    shopeePrice: 229.00,
    imageUrl: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=80",
    shopeeUrl: "https://shopee.com.br",
    variations: ["Luz Quente (Dourada)", "Luz Neutra (Preta)", "Luz Branca (Prata)"],
    isActive: true,
    isPromo: false,
    isNew: true,
    description: "Iluminação aconchegante regulável para canto de leitura ou sala de estar com acabamento em alumínio escovado."
  },
  {
    id: "prod-4",
    name: "Rack com Painel para TV até 65 Polegadas Ripado",
    category: "Sala de Estar",
    price: 890.00,
    promoPrice: 799.00,
    imageUrl: "https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?w=800&auto=format&fit=crop&q=80",
    shopeeUrl: "https://shopee.com.br",
    variations: ["Ripado Cinamomo", "Ripado Carvalho Claro", "Off-White c/ Freijó"],
    isActive: true,
    isPromo: true,
    isNew: false,
    description: "Painel ripado legítimo com fita de LED embutida e gavetas basculantes para organização perfeita."
  },
  {
    id: "prod-5",
    name: "Espelho Orgânico Lapidado com Suporte Oculto 80x50",
    category: "Decoração",
    price: 199.90,
    shopeePrice: 189.90,
    imageUrl: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800&auto=format&fit=crop&q=80",
    shopeeUrl: "https://shopee.com.br",
    variations: ["Borda Lapidada Lisa", "Moldura Couro Caramelo", "Moldura Alumínio Preto"],
    isActive: true,
    isPromo: false,
    isNew: true,
    description: "Tendência máxima de decoração. Espelho cristal premium sem distorção e corte orgânico fluido."
  },
  {
    id: "prod-6",
    name: "Mesa Escrivaninha Industrial 120cm Tampo Carvalho",
    category: "Escritório",
    price: 349.90,
    promoPrice: 299.90,
    imageUrl: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800&auto=format&fit=crop&q=80",
    variations: ["Preto com Carvalho", "Branco com Freijó", "Todo Preto"],
    isActive: true,
    isPromo: true,
    isNew: false,
    description: "Estrutura tubular de aço com pintura eletrostática e tampo reforçado em MDF 25mm resistente a riscos."
  }
];
