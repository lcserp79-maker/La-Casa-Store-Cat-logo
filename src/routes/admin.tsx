import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, LogOut, Package, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCatalog } from "@/components/catalog/CatalogProvider";
import { PinGate } from "@/components/catalog/admin/PinGate";
import { ProductManager } from "@/components/catalog/admin/ProductManager";
import { StoreSettings } from "@/components/catalog/admin/StoreSettings";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Painel do Lojista | La Casa Store" },
      { name: "description", content: "Área restrita para gerenciar produtos e configurações do catálogo da La Casa Store." },
      { property: "og:title", content: "Painel do Lojista | La Casa Store" },
      { property: "og:description", content: "Área restrita para gerenciar produtos e configurações do catálogo da La Casa Store." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { ready, adminToken, setAdminToken, config } = useCatalog();

  if (!ready) {
    return (
      <main className="mx-auto max-w-5xl space-y-4 px-4 py-10">
        <Skeleton className="h-10 w-64 bg-[#002619]" />
        <Skeleton className="h-40 w-full bg-[#002619]" />
      </main>
    );
  }

  if (!adminToken) return <PinGate />;

  return (
    <div className="min-h-screen bg-[#020906] text-white">
      <header className="border-b border-[#1F3529] bg-[#002619]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#00C875]">Painel do Lojista</p>
            <h1 className="truncate text-xl font-extrabold tracking-tight font-sora text-white">{config.name}</h1>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="secondary" size="sm" className="bg-[#020906] hover:bg-[#001f14] text-[#00C875] border border-[#1F3529]">
              <Link to="/">
                <ArrowLeft aria-hidden className="mr-1.5 size-4" /> Ver catálogo
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setAdminToken(null)}
              className="text-[#94A3B8] hover:text-[#EF4444] hover:bg-[#020906]"
            >
              <LogOut aria-hidden className="mr-1.5 size-4" /> Sair
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        <Tabs defaultValue="produtos">
          <TabsList className="mb-5 bg-[#002619] border border-[#1F3529] p-1">
            <TabsTrigger
              value="produtos"
              className="data-[state=active]:bg-[#00C875] data-[state=active]:text-[#020906] text-[#94A3B8] font-bold"
            >
              <Package className="mr-1.5 size-4" aria-hidden /> Produtos
            </TabsTrigger>
            <TabsTrigger
              value="loja"
              className="data-[state=active]:bg-[#00C875] data-[state=active]:text-[#020906] text-[#94A3B8] font-bold"
            >
              <Settings className="mr-1.5 size-4" aria-hidden /> Configurações da loja
            </TabsTrigger>
          </TabsList>
          <TabsContent value="produtos">
            <ProductManager />
          </TabsContent>
          <TabsContent value="loja">
            <StoreSettings />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
