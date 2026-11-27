import { createFileRoute } from "@tanstack/react-router";
import { Catalogs } from "@/pages/Catalogs";

export const Route = createFileRoute("/catalogos")({
  head: () => ({
    meta: [
      { title: "Catálogos — La Casa Store" },
      { name: "description", content: "Gerencie múltiplos catálogos digitais da La Casa Store." },
      { property: "og:title", content: "Catálogos — La Casa Store" },
      { property: "og:description", content: "Gerencie múltiplos catálogos digitais da La Casa Store." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Catalogs,
});
