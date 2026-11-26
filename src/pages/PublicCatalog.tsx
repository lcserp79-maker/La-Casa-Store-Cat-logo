import { useMemo, useState } from "react";
import { Search, ShoppingCart, X, Minus, Plus } from "lucide-react";
import logo from "@/assets/logo.png";
import { Button } from "@/components/Button";
import { catalogService } from "@/services/catalogService";
import { formatPrice } from "@/config/brand";
import type { CartItem, Product } from "@/types";

export function PublicCatalog({ slug }: { slug: string }) {
  const catalog = catalogService.getCatalog(slug);
  const products = catalogService.listProducts();
  const categories = ["Todas", ...new Set(products.map((p) => p.category))];
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Todas");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [open, setOpen] = useState(false);

  const list = useMemo(() => products.filter((p) =>
    (cat === "Todas" || p.category === cat) && p.name.toLowerCase().includes(q.toLowerCase())), [products, q, cat]);

  const addToCart = (p: Product) => setCart((c) => {
    const f = c.find((i) => i.product.id === p.id);
    return f ? c.map((i) => i === f ? { ...i, quantity: i.quantity + 1 } : i) : [...c, { product: p, quantity: 1 }];
  });
  const change = (id: string, d: number) => setCart((c) => c.map((i) => i.product.id === id ? { ...i, quantity: i.quantity + d } : i).filter((i) => i.quantity > 0));
  const count = cart.reduce((s, i) => s + i.quantity, 0);
  const total = cart.reduce((s, i) => s + i.quantity * i.product.price, 0);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 p-4">
          <img src={logo} alt="" className="h-11 w-11 rounded-xl" />
          <p className="flex-1 font-display text-lg font-bold">{catalog.storeName}</p>
          <button onClick={() => setOpen(true)} className="relative rounded-xl border p-2.5" aria-label="Carrinho">
            <ShoppingCart size={20} />
            {count > 0 && <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{count}</span>}
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl p-4">
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar produtos..."
            className="w-full rounded-xl border bg-card py-3 pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <div className="mt-4 flex gap-2 overflow-x-auto">
          {categories.map((c) => (
            <button key={c} onClick={() => setCat(c)}
              className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm ${cat === c ? "bg-primary font-semibold text-primary-foreground" : "border bg-card"}`}>{c}</button>
          ))}
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {list.map((p) => (
            <div key={p.id} className="flex flex-col overflow-hidden rounded-2xl border bg-card shadow-card">
              <img src={p.image} alt={p.name} className="aspect-square w-full object-cover" />
              <div className="flex flex-1 flex-col p-3">
                <p className="text-sm font-semibold">{p.name}</p>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{p.description}</p>
                <p className="mt-2 font-display text-lg font-bold text-primary">{formatPrice(p.price)}</p>
                <Button className="mt-auto w-full" disabled={p.status === "esgotado"} onClick={() => addToCart(p)}>
                  {p.status === "esgotado" ? "Esgotado" : "Adicionar"}
                </Button>
              </div>
            </div>
          ))}
          {list.length === 0 && <p className="col-span-full py-10 text-center text-muted-foreground">Nenhum produto encontrado.</p>}
        </div>
      </main>
      {open && (
        <div className="fixed inset-0 z-20 flex justify-end bg-background/60" onClick={() => setOpen(false)}>
          <div className="flex h-full w-full max-w-sm flex-col border-l bg-card p-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <p className="font-display text-lg font-bold">Seu carrinho</p>
              <button onClick={() => setOpen(false)} aria-label="Fechar"><X /></button>
            </div>
            <div className="mt-4 flex-1 space-y-3 overflow-y-auto">
              {cart.length === 0 && <p className="text-sm text-muted-foreground">Carrinho vazio.</p>}
              {cart.map((i) => (
                <div key={i.product.id} className="flex items-center gap-3">
                  <img src={i.product.image} alt="" className="h-12 w-12 rounded-lg object-cover" />
                  <div className="flex-1 text-sm"><p className="font-medium">{i.product.name}</p><p className="text-muted-foreground">{formatPrice(i.product.price)}</p></div>
                  <button onClick={() => change(i.product.id, -1)} className="rounded border p-1"><Minus size={14} /></button>
                  <span className="w-5 text-center text-sm">{i.quantity}</span>
                  <button onClick={() => change(i.product.id, 1)} className="rounded border p-1"><Plus size={14} /></button>
                </div>
              ))}
            </div>
            <div className="border-t pt-4">
              <div className="flex justify-between font-semibold"><span>Total</span><span>{formatPrice(total)}</span></div>
              <Button className="mt-3 w-full" disabled={!cart.length}>Finalizar pelo WhatsApp (demo)</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
