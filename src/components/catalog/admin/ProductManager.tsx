import { Check, Copy, Eye, EyeOff, PackagePlus, Pencil, Trash2 } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { copyText } from "@/lib/catalog/clipboard";
import { buildOfferText, buildProductUrl, effectivePrice, formatBRL, hasPromo } from "@/lib/catalog/logic";
import type { Product } from "@/lib/catalog/types";
import { useCatalog } from "../CatalogProvider";
import { ProductImage } from "../ProductImage";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductFormDialog } from "./ProductFormDialog";
import { useAdminCatalog } from "./useAdminCatalog";

export function ProductManager() {
  const { config } = useCatalog();
  const { products, loading, setProductActive, deleteProduct } = useAdminCatalog();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copiedTimer = useRef<number | undefined>(undefined);

  const categories = useMemo(() => Array.from(new Set(products.map((p) => p.category))).sort(), [products]);
  const activeCount = products.filter((p) => p.isActive).length;

  const copyOffer = async (product: Product) => {
    const text = buildOfferText({
      storeName: config.name,
      product,
      productUrl: buildProductUrl(window.location.origin, product.id),
    });
    if (!(await copyText(text))) {
      toast.error("Não foi possível copiar a oferta.");
      return;
    }
    setCopiedId(product.id);
    window.clearTimeout(copiedTimer.current);
    copiedTimer.current = window.setTimeout(() => setCopiedId(null), 2000);
    toast.success("Texto da oferta copiado com sucesso!");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-white font-sora">Produtos do Catálogo</h2>
          <p className="text-xs text-[#94A3B8]">
            {products.length} cadastrados · {activeCount} visíveis na vitrine
          </p>
        </div>

        <Button
          type="button"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
          className="flex items-center gap-2 rounded-xl bg-[#00C875] font-bold text-[#020906] hover:bg-[#00C875]/90 shadow-glow"
        >
          <PackagePlus className="size-4" /> Novo Produto
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-16 w-full rounded-xl bg-[#002619]" />
          <Skeleton className="h-16 w-full rounded-xl bg-[#002619]" />
          <Skeleton className="h-16 w-full rounded-xl bg-[#002619]" />
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-[#1F3529] bg-[#002619] p-8 text-center">
          <p className="text-white font-bold">Nenhum produto cadastrado ainda.</p>
          <p className="text-xs text-[#94A3B8] mt-1">Clique em "Novo Produto" para iniciar.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#1F3529] bg-[#002619]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-white">
              <thead className="border-b border-[#1F3529] bg-[#020906]/60 text-xs font-semibold text-[#94A3B8]">
                <tr>
                  <th className="px-4 py-3">Produto</th>
                  <th className="px-4 py-3">Categoria</th>
                  <th className="px-4 py-3">Preço</th>
                  <th className="px-4 py-3">Marketplaces</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1F3529]">
                {products.map((p) => {
                  const copied = copiedId === p.id;
                  return (
                    <tr key={p.id} className="hover:bg-[#020906]/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-[#020906]">
                            <ProductImage src={p.imageUrl} alt={p.name} className="size-full" />
                          </div>
                          <span className="font-bold text-white line-clamp-1">{p.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#94A3B8]">{p.category}</td>
                      <td className="px-4 py-3">
                        <span className="font-extrabold text-[#00C875]">
                          {formatBRL(effectivePrice(p))}
                        </span>
                        {hasPromo(p) && (
                          <span className="block text-[11px] text-[#94A3B8] line-through">
                            {formatBRL(p.price)}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {p.shopeeUrl ? (
                          <span className="text-[#D69A00] font-semibold">Shopee vinculada</span>
                        ) : (
                          <span className="text-[#94A3B8]">Somente WhatsApp</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => setProductActive.mutate({ id: p.id, isActive: !p.isActive })}
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold transition-all ${
                            p.isActive
                              ? "bg-[#00C875]/20 text-[#00C875] border border-[#00C875]/40"
                              : "bg-[#94A3B8]/20 text-[#94A3B8] border border-[#1F3529]"
                          }`}
                        >
                          {p.isActive ? "Visível" : "Oculto"}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => copyOffer(p)}
                            title="Copiar texto de oferta"
                            className="rounded-lg text-[#94A3B8] hover:text-[#00C875]"
                          >
                            {copied ? <Check className="size-4 text-[#00C875]" /> : <Copy className="size-4" />}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setEditing(p);
                              setFormOpen(true);
                            }}
                            className="rounded-lg text-[#94A3B8] hover:text-white"
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleting(p)}
                            className="rounded-lg text-[#94A3B8] hover:text-[#EF4444]"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ProductFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        product={editing}
        categories={categories}
      />

      <AlertDialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent className="border-[#1F3529] bg-[#002619] text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-sora text-white">Excluir Produto?</AlertDialogTitle>
            <AlertDialogDescription className="text-[#94A3B8]">
              Tem certeza que deseja excluir "{deleting?.name}"? Esta ação removerá o produto do catálogo.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-[#1F3529] bg-[#020906] text-white">Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleting) deleteProduct.mutate(deleting.id);
                setDeleting(null);
              }}
              className="bg-[#EF4444] text-white font-bold hover:bg-[#EF4444]/90"
            >
              Confirmar Exclusão
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
