export const brand = {
  name: "La Casa Store",
  appName: "La Casa Store — Catálogos Digitais",
  tagline: "Crie catálogos digitais por link em minutos.",
  defaultColor: "#1f9d55",
  colorOptions: ["#1f9d55", "#0f172a", "#c2410c", "#be185d", "#2563eb", "#b45309"],
};

export const formatPrice = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
