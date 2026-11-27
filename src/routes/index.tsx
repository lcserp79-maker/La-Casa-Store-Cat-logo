import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/pages/Dashboard";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Dashboard — A La Casa Store" }, { name: "description", content: "Painel de catálogos digitais da A La Casa Store." }, { property: "og:title", content: "Dashboard — A La Casa Store" }, { property: "og:description", content: "Painel de catálogos digitais da A La Casa Store." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Dashboard,
});
