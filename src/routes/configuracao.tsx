import { createFileRoute } from "@tanstack/react-router";
import { CatalogSettings } from "@/pages/CatalogSettings";

export const Route = createFileRoute("/configuracao")({
  head: () => ({ meta: [{ title: "Configuração do catálogo — A La Casa Store" }, { name: "description", content: "Defina nome, logotipo, cor, WhatsApp e link da sua loja." }, { property: "og:title", content: "Configuração do catálogo — A La Casa Store" }, { property: "og:description", content: "Defina nome, logotipo, cor, WhatsApp e link da sua loja." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: CatalogSettings,
});
