import type { Catalog, Product } from "@/types";

const img = (id: string) => `https://images.unsplash.com/${id}?w=600&q=70&auto=format&fit=crop`;

export const mockCatalogs: Catalog[] = [
  { id: "1", storeName: "La Casa Store", slug: "lacasa", whatsapp: "(11) 99999-0000", primaryColor: "#1f9d55", productCount: 8, orders: 24 },
  { id: "2", storeName: "Casa & Decoração", slug: "casa-decor", whatsapp: "(11) 98888-1111", primaryColor: "#b45309", productCount: 15, orders: 9 },
  { id: "3", storeName: "Cozinha Gourmet", slug: "cozinha", whatsapp: "(21) 97777-2222", primaryColor: "#be185d", productCount: 6, orders: 4 },
];

export const mockProducts: Product[] = [
  { id: "p1", name: "Jogo de Panelas Antiaderente", description: "5 peças com tampas de vidro.", price: 349.9, category: "Cozinha", image: img("photo-1556909114-f6e7ad7d3136"), status: "ativo" },
  { id: "p2", name: "Luminária de Mesa", description: "Base em madeira, luz quente.", price: 129.9, category: "Decoração", image: img("photo-1507473885765-e6ed057f782c"), status: "ativo" },
  { id: "p3", name: "Kit Toalhas de Banho", description: "100% algodão, 4 peças.", price: 159.0, category: "Banho", image: img("photo-1616627561950-9f746e330187"), status: "esgotado" },
  { id: "p4", name: "Vaso Cerâmica", description: "Feito à mão, 25 cm.", price: 89.9, category: "Decoração", image: img("photo-1578500494198-246f612d3b3d"), status: "ativo" },
  { id: "p5", name: "Conjunto de Xícaras", description: "6 xícaras de porcelana.", price: 119.9, category: "Cozinha", image: img("photo-1514228742587-6b1558fcca3d"), status: "ativo" },
  { id: "p6", name: "Almofada Decorativa", description: "Capa em linho 45x45.", price: 69.9, category: "Decoração", image: img("photo-1584100936595-c0654b55a2e2"), status: "ativo" },
];
