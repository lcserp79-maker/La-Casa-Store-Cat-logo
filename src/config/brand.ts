export const brand = {
  name: "La Casa Store",
  appName: "La Casa Store — Catálogos Digitais",
  platform: "Catálogos Digitais",
  tagline: "Casa, cozinha e decoração selecionadas com cuidado.",
  defaultColor: "#141414",
  colorOptions: ["#141414", "#3a3a3d", "#c9a96a", "#8a6d3b", "#f2f0eb", "#1f4d3a"],
};

export const formatPrice = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
