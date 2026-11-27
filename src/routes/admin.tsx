import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, LogOut, Package, Settings, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CatalogProvider, useCatalog } from "@/components/catalog/CatalogProvider";
import { PinGate } from "@/components/catalog/admin/PinGate";
import { ProductManager } from "@/components/catalog/admin/ProductManager";
import { StoreSettings } from "@/components/catalog/admin/StoreSettings";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Painel do Lojista | La Casa Store" },
      { name: "description", content: "Área restrita para gerenciamento do catálogo e produtos da La Casa Store." },
      { property: "og:title", content: "Painel do Lojista | La Casa Store" },
      { property: "og:description", content: "Área restrita para gerenciamento do catálogo e produtos da La Casa Store." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminRouteWrapper,
});

function AdminRouteWrapper() {
  return (
    <CatalogProvider>
      <AdminPage />
    </CatalogProvider>
  );
}

function AdminPage() {
  const { ready, adminToken, setAdminToken, config } = useCatalog();

  if (!ready) {
    return (
      <main className="mx-auto max-w-5xl space-y-4 px-4 py-10 bg-[#020906] min-h-screen">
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
            <h1 className="truncate text-xl font-extrabold tracking-tight text-white font-sora">{config.name}</h1>
          </div>

          <div className="flex gap-2">
            <Link to="/">
              <Button variant="outline" className="rounded-xl border-[#1F3529] bg-[#020906] text-xs font-bold text-white hover:border-[#00C875]">
                <Store className="mr-1.5 size-4" /> Ver Catálogo
              </Button>
            </Link>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setAdminToken(null)}
              className="rounded-xl text-xs text-[#94A3B8] hover:text-[#EF4444]"
            >
              <LogOut className="mr-1.5 size-4" /> Sair
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <Tabs defaultValue="products" className="space-y-6">
          <TabsList className="rounded-xl border border-[#1F3529] bg-[#002619] p-1 text-[#94A3B8]">
            <TabsTrigger value="products" className="rounded-lg data-[state=active]:bg-[#00C875] data-[state=active]:text-[#020906] font-bold">
              <Package className="mr-1.5 size-4" /> Produtos
            </TabsTrigger>
            <TabsTrigger value="settings" className="rounded-lg data-[state=active]:bg-[#00C875] data-[state=active]:text-[#020906] font-bold">
              <Settings className="mr-1.5 size-4" /> Loja & PIN
            </TabsTrigger>
          </TabsList>

          <TabsContent value="products">
            <ProductManager />
          </TabsContent>

          <TabsContent value="settings">
            <StoreSettings />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
