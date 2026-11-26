import { createFileRoute } from "@tanstack/react-router";
import { Products } from "@/pages/Products";

export const Route = createFileRoute("/produtos")({
  head: () => ({ meta: [{ title: "Produtos — A La Casa Store" }, { name: "description", content: "Gerencie fotos, preços, categorias e estoque dos produtos." }, { property: "og:title", content: "Produtos — A La Casa Store" }, { property: "og:description", content: "Gerencie fotos, preços, categorias e estoque dos produtos." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Products,
});
