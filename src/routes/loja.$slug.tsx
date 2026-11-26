import { createFileRoute } from "@tanstack/react-router";
import { PublicCatalog } from "@/pages/PublicCatalog";

export const Route = createFileRoute("/loja/$slug")({
  head: () => ({ meta: [{ title: "Catálogo — A La Casa Store" }, { name: "description", content: "Veja os produtos e monte seu pedido." }, { property: "og:title", content: "Catálogo — A La Casa Store" }, { property: "og:description", content: "Veja os produtos e monte seu pedido." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: function LojaPage() {
    const { slug } = Route.useParams();
    return <PublicCatalog slug={slug} />;
  },
});
