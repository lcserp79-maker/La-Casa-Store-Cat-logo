export const brand = {
  name: "La Casa Store",
  tagline: "Catálogos Digitais & E-commerce de Alta Conversão",
  colors: {
    bgMain: "#020906",
    bgSidebar: "#002619",
    bgCard: "#151D19",
    primary: "#00C875",
    cyan: "#00B8C8",
    gold: "#D69A00",
    danger: "#C91F45",
    border: "#1F3529",
    borderSubtle: "#142B20",
    textMuted: "#94A3B8",
    textWhite: "#FFFFFF",
  },
  social: {
    instagram: "@lacasastore.oficial",
    shopee: "lacasastore",
    tiktok: "@lacasastore",
    whatsappDefault: "(11) 99999-0000",
  },
} as const;

export function formatPrice(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("pt-BR").format(value);
}
