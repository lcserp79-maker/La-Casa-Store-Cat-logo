import { useState } from "react";
import { Plus } from "lucide-react";
import { AppLayout } from "@/layouts/AppLayout";
import { Button } from "@/components/Button";
import { Field, inputClass } from "@/components/Field";
import { catalogService } from "@/services/catalogService";
import { formatPrice } from "@/config/brand";
import type { Product, ProductStatus } from "@/types";

const empty = { name: "", description: "", price: "", category: "", image: "", status: "ativo" as ProductStatus };

export function Products() {
  const [products, setProducts] = useState<Product[]>(catalogService.listProducts());
  const [form, setForm] = useState(empty);
  const [open, setOpen] = useState(false);

  const add = () => {
    if (!form.name) return;
    setProducts([{ ...form, id: crypto.randomUUID(), price: Number(form.price) || 0,
      image: form.image || "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&q=70" }, ...products]);
    setForm(empty); setOpen(false);
  };
  const toggle = (id: string) => setProducts(products.map((p) => p.id === id ? { ...p, status: p.status === "ativo" ? "esgotado" : "ativo" } : p));

  return (
    <AppLayout title="Produtos">
      <Button onClick={() => setOpen(!open)}><Plus size={16} /> Adicionar produto</Button>
      {open && (
        <div className="mt-4 grid gap-4 rounded-2xl border bg-card p-6 shadow-card md:grid-cols-2">
          <Field label="Foto">
            <input type="file" accept="image/*" className="text-sm"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) setForm({ ...form, image: URL.createObjectURL(f) }); }} />
          </Field>
          <Field label="Nome"><input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Descrição"><input className={inputClass} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
          <Field label="Preço (R$)"><input type="number" className={inputClass} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></Field>
          <Field label="Categoria"><input className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></Field>
          <Field label="Status">
            <select className={inputClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ProductStatus })}>
              <option value="ativo">Ativo</option><option value="esgotado">Esgotado</option>
            </select>
          </Field>
          <div className="md:col-span-2"><Button onClick={add}>Salvar produto</Button></div>
        </div>
      )}
      <div className="mt-6 overflow-hidden rounded-2xl border bg-card shadow-card">
        {products.map((p) => (
          <div key={p.id} className="flex items-center gap-4 border-b p-4 last:border-b-0">
            <img src={p.image} alt={p.name} className="h-14 w-14 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{p.name}</p>
              <p className="truncate text-xs text-muted-foreground">{p.category} · {p.description}</p>
            </div>
            <p className="hidden font-semibold sm:block">{formatPrice(p.price)}</p>
            <button onClick={() => toggle(p.id)}
              className={`rounded-full px-3 py-1 text-xs font-semibold ${p.status === "ativo" ? "bg-primary/15 text-primary" : "bg-destructive/15 text-destructive"}`}>
              {p.status === "ativo" ? "Ativo" : "Esgotado"}
            </button>
          </div>
        ))}
      </div>
    </AppLayout>
  );
}
