import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { parsePrice, parseVariations, priceToInput, safeUrl } from "@/lib/catalog/logic";
import type { Product } from "@/lib/catalog/types";
import { useAdminCatalog } from "./useAdminCatalog";

interface FormState {
  name: string;
  category: string;
  price: string;
  promoPrice: string;
  shopeePrice: string;
  imageUrl: string;
  shopeeUrl: string;
  variations: string;
  description: string;
  isActive: boolean;
  isPromo: boolean;
  isNew: boolean;
}

const emptyForm: FormState = {
  name: "",
  category: "",
  price: "",
  promoPrice: "",
  shopeePrice: "",
  imageUrl: "",
  shopeeUrl: "",
  variations: "",
  description: "",
  isActive: true,
  isPromo: false,
  isNew: false,
};

const toForm = (p: Product): FormState => ({
  name: p.name,
  category: p.category,
  price: priceToInput(p.price),
  promoPrice: priceToInput(p.promoPrice),
  shopeePrice: priceToInput(p.shopeePrice),
  imageUrl: p.imageUrl,
  shopeeUrl: p.shopeeUrl ?? "",
  variations: (p.variations ?? []).join(", "),
  description: p.description ?? "",
  isActive: p.isActive,
  isPromo: p.isPromo,
  isNew: p.isNew,
});

export function ProductFormDialog({
  open,
  onOpenChange,
  product,
  categories,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null;
  categories: string[];
}) {
  const { saveProduct } = useAdminCatalog();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setForm(product ? toForm(product) : emptyForm);
    setErrors({});
  }, [product, open]);

  const set = (key: keyof FormState, value: unknown) => setForm((p) => ({ ...p, [key]: value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.name.trim()) nextErrors["name"] = "Informe o nome do produto.";
    if (!form.category.trim()) nextErrors["category"] = "Informe a categoria.";
    const price = parsePrice(form.price);
    if (price === undefined || price <= 0) nextErrors["price"] = "Informe um preço válido.";
    const promo = parsePrice(form.promoPrice);
    if (form.promoPrice.trim() && (promo === undefined || promo <= 0)) nextErrors["promoPrice"] = "Preço inválido.";
    if (promo !== undefined && price !== undefined && promo >= price) nextErrors["promoPrice"] = "O promocional deve ser menor que o original.";
    const shopeePrice = parsePrice(form.shopeePrice);
    if (form.shopeePrice.trim() && (shopeePrice === undefined || shopeePrice <= 0)) nextErrors["shopeePrice"] = "Preço Shopee inválido.";
    if (form.shopeeUrl.trim() && !safeUrl(form.shopeeUrl)) nextErrors["shopeeUrl"] = "Link da Shopee inválido.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    saveProduct.mutate(
      {
        ...(product?.id ? { id: product.id } : {}),
        name: form.name.trim(),
        category: form.category.trim(),
        price: price!,
        promoPrice: promo,
        shopeePrice,
        imageUrl: form.imageUrl.trim(),
        shopeeUrl: form.shopeeUrl.trim() || undefined,
        variations: parseVariations(form.variations),
        description: form.description.trim() || undefined,
        isActive: form.isActive,
        isPromo: form.isPromo || Boolean(promo),
        isNew: form.isNew,
      },
      {
        onSuccess: () => onOpenChange(false),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl border-[#1F3529] bg-[#002619] p-6 text-white max-h-[90vh] overflow-y-auto">
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold font-sora text-white">
              {product ? "Editar Produto" : "Novo Produto"}
            </DialogTitle>
            <DialogDescription className="text-[#94A3B8]">
              Preencha os dados e links de marketplaces para adicionar à vitrine.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 space-y-1">
              <Label htmlFor="prod-name" className="text-xs text-[#94A3B8]">Nome do Produto *</Label>
              <Input
                id="prod-name"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="Ex: Mesa de Centro Industrial Redonda"
                className="rounded-xl border-[#1F3529] bg-[#020906] text-white"
              />
              {errors["name"] && <p className="text-xs text-[#EF4444]">{errors["name"]}</p>}
            </div>

            <div className="space-y-1">
              <Label htmlFor="prod-cat" className="text-xs text-[#94A3B8]">Categoria *</Label>
              <Input
                id="prod-cat"
                value={form.category}
                onChange={(e) => set("category", e.target.value)}
                list="category-suggestions"
                placeholder="Ex: Sala de Estar"
                className="rounded-xl border-[#1F3529] bg-[#020906] text-white"
              />
              <datalist id="category-suggestions">
                {categories.map((c) => <option key={c} value={c} />)}
              </datalist>
              {errors["category"] && <p className="text-xs text-[#EF4444]">{errors["category"]}</p>}
            </div>

            <div className="space-y-1">
              <Label htmlFor="prod-price" className="text-xs text-[#94A3B8]">Preço Normal (R$) *</Label>
              <Input
                id="prod-price"
                value={form.price}
                onChange={(e) => set("price", e.target.value)}
                placeholder="Ex: 249,90"
                className="rounded-xl border-[#1F3529] bg-[#020906] text-white"
              />
              {errors["price"] && <p className="text-xs text-[#EF4444]">{errors["price"]}</p>}
            </div>

            <div className="space-y-1">
              <Label htmlFor="prod-promo" className="text-xs text-[#94A3B8]">Preço Promocional (R$)</Label>
              <Input
                id="prod-promo"
                value={form.promoPrice}
                onChange={(e) => set("promoPrice", e.target.value)}
                placeholder="Ex: 199,90"
                className="rounded-xl border-[#1F3529] bg-[#020906] text-white"
              />
              {errors["promoPrice"] && <p className="text-xs text-[#EF4444]">{errors["promoPrice"]}</p>}
            </div>

            <div className="space-y-1">
              <Label htmlFor="prod-shopee-price" className="text-xs text-[#94A3B8]">Preço na Shopee (R$)</Label>
              <Input
                id="prod-shopee-price"
                value={form.shopeePrice}
                onChange={(e) => set("shopeePrice", e.target.value)}
                placeholder="Ex: 189,90"
                className="rounded-xl border-[#1F3529] bg-[#020906] text-white"
              />
              {errors["shopeePrice"] && <p className="text-xs text-[#EF4444]">{errors["shopeePrice"]}</p>}
            </div>

            <div className="sm:col-span-2 space-y-1">
              <Label htmlFor="prod-img" className="text-xs text-[#94A3B8]">URL da Imagem</Label>
              <Input
                id="prod-img"
                value={form.imageUrl}
                onChange={(e) => set("imageUrl", e.target.value)}
                placeholder="https://..."
                className="rounded-xl border-[#1F3529] bg-[#020906] text-white"
              />
            </div>

            <div className="sm:col-span-2 space-y-1">
              <Label htmlFor="prod-shopee-url" className="text-xs text-[#94A3B8]">Link direto na Shopee</Label>
              <Input
                id="prod-shopee-url"
                value={form.shopeeUrl}
                onChange={(e) => set("shopeeUrl", e.target.value)}
                placeholder="https://shopee.com.br/produto/..."
                className="rounded-xl border-[#1F3529] bg-[#020906] text-white"
              />
              {errors["shopeeUrl"] && <p className="text-xs text-[#EF4444]">{errors["shopeeUrl"]}</p>}
            </div>

            <div className="sm:col-span-2 space-y-1">
              <Label htmlFor="prod-vars" className="text-xs text-[#94A3B8]">Opções/Variações (separadas por vírgula)</Label>
              <Input
                id="prod-vars"
                value={form.variations}
                onChange={(e) => set("variations", e.target.value)}
                placeholder="Ex: Preto, Carvalho, Off-White"
                className="rounded-xl border-[#1F3529] bg-[#020906] text-white"
              />
            </div>

            <div className="sm:col-span-2 space-y-1">
              <Label htmlFor="prod-desc" className="text-xs text-[#94A3B8]">Descrição do Produto</Label>
              <Textarea
                id="prod-desc"
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Detalhes sobre acabamento, medidas e diferenciais..."
                className="rounded-xl border-[#1F3529] bg-[#020906] text-white"
              />
            </div>

            <div className="sm:col-span-2 flex flex-wrap gap-6 pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <Switch checked={form.isActive} onCheckedChange={(v) => set("isActive", v)} />
                <span className="text-xs font-semibold text-white">Ativo na vitrine</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <Switch checked={form.isPromo} onCheckedChange={(v) => set("isPromo", v)} />
                <span className="text-xs font-semibold text-[#00C875]">Destaque em Oferta</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <Switch checked={form.isNew} onCheckedChange={(v) => set("isNew", v)} />
                <span className="text-xs font-semibold text-[#00B8C8]">Badge de Novidade</span>
              </label>
            </div>
          </div>

          <DialogFooter className="pt-4 border-t border-[#1F3529]">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              className="text-[#94A3B8] hover:text-white"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={saveProduct.isPending}
              className="rounded-xl bg-[#00C875] font-bold text-[#020906] hover:bg-[#00C875]/90 shadow-glow"
            >
              {saveProduct.isPending ? "Salvando..." : "Salvar Produto"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
