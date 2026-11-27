import { Link } from "@tanstack/react-router";
import { BookOpen, Package, ShoppingBag, Plus, ExternalLink } from "lucide-react";
import { AppLayout } from "@/layouts/AppLayout";
import { StatCard } from "@/components/StatCard";
import { catalogService } from "@/services/catalogService";

export function Dashboard() {
  const catalogs = catalogService.listCatalogs();
  const products = catalogs.reduce((s, c) => s + c.productCount, 0);
  const orders = catalogs.reduce((s, c) => s + c.orders, 0);
  return (
    <AppLayout title="Dashboard">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Catálogos" value={catalogs.length} icon={BookOpen} />
        <StatCard label="Produtos" value={products} icon={Package} />
        <StatCard label="Pedidos" value={orders} icon={ShoppingBag} />
      </div>
      <div className="mt-8 flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">Seus catálogos</h2>
        <Link to="/configuracao" className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-glow">
          <Plus size={16} /> Criar catálogo
        </Link>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {catalogs.map((c) => (
          <div key={c.id} className="rounded-2xl border bg-card p-5 shadow-card">
            <div className="flex items-center gap-3">
              <span className="h-10 w-10 rounded-xl" style={{ background: c.primaryColor }} />
              <div>
                <p className="font-semibold">{c.storeName}</p>
                <p className="text-xs text-muted-foreground">/loja/{c.slug}</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">{c.productCount} produtos · {c.orders} pedidos</p>
            <Link to="/loja/$slug" params={{ slug: c.slug }} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
              Abrir catálogo <ExternalLink size={14} />
            </Link>
          </div>
        ))}
      </div>
    </AppLayout>
  );
}
