import { Link2, MessageCircle, Plus, ShieldCheck, ShoppingBag, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { copyText } from "@/lib/catalog/clipboard";
import {
  buildProductQuestion,
  buildProductUrl,
  buildWhatsAppUrl,
  effectivePrice,
  formatBRL,
  hasPromo,
  isValidWhatsApp,
  safeUrl,
} from "@/lib/catalog/logic";
import type { Product } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";
import { useCatalog } from "./CatalogProvider";
import { ProductImage } from "./ProductImage";

export function ProductCard({ product, highlighted }: { product: Product; highlighted: boolean }) {
  const { config, addToCart } = useCatalog();
  const variations = product.variations ?? [];
  const [selected, setSelected] = useState<string | undefined>(variations[0]);
  const variation = selected && variations.includes(selected) ? selected : variations[0];
  const shopeeUrl = safeUrl(product.shopeeUrl);
  const promo = hasPromo(product);
  const productUrl = () => buildProductUrl(window.location.origin, product.id);

  const askOnWhatsApp = () => {
    if (!isValidWhatsApp(config.whatsappNumber)) {
      toast.error("WhatsApp da loja não configurado.");
      return;
    }
    const text = buildProductQuestion({
      storeName: config.name,
      product,
      ...(variation ? { variation } : {}),
      productUrl: productUrl(),
    });
    window.open(buildWhatsAppUrl(config.whatsappNumber, text), "_blank", "noopener,noreferrer");
  };

  const copyProductLink = async () => {
    if (await copyText(productUrl())) toast.success("Link do produto copiado!");
    else toast.error("Não foi possível copiar o link.");
  };

  return (
    <article
      id={`produto-${product.id}`}
      className={cn(
        "group flex scroll-mt-40 flex-col overflow-hidden rounded-2xl border border-[#1F3529] bg-[#002619] transition-all duration-300 hover:-translate-y-1 hover:border-[#00C875]/40 hover:shadow-card",
        highlighted && "border-[#00C875] shadow-glow",
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#020906]">
        <ProductImage
          src={product.imageUrl}
          alt={product.name}
          className="size-full"
        />

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.isNew && (
            <span className="flex items-center gap-1 rounded-full bg-[#00B8C8]/90 px-2.5 py-0.5 text-[11px] font-bold text-[#020906] backdrop-blur-md">
              <Sparkles className="size-3" /> NOVO
            </span>
          )}
          {promo && (
            <span className="rounded-full bg-[#00C875] px-2.5 py-0.5 text-[11px] font-bold text-[#020906] shadow-glow">
              OFERTA
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={copyProductLink}
          aria-label="Copiar link do produto"
          className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full bg-[#020906]/75 text-white backdrop-blur-md transition-colors hover:bg-[#00C875] hover:text-[#020906]"
        >
          <Link2 className="size-4" />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#00C875]">
          {product.category}
        </span>
        <h3 className="mt-1 line-clamp-2 text-base font-bold text-white group-hover:text-[#00C875] transition-colors">
          {product.name}
        </h3>

        {product.description && (
          <p className="mt-1.5 line-clamp-2 text-xs text-[#94A3B8]">
            {product.description}
          </p>
        )}

        {variations.length > 0 && (
          <div className="mt-3">
            <span className="block text-[11px] font-medium text-[#94A3B8]">Opções:</span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {variations.map((v) => {
                const isSelected = v === variation;
                return (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setSelected(v)}
                    className={cn(
                      "rounded-lg border px-2.5 py-1 text-xs font-semibold transition-all",
                      isSelected
                        ? "border-[#00C875] bg-[#00C875]/15 text-[#00C875]"
                        : "border-[#1F3529] bg-[#020906]/60 text-[#94A3B8] hover:border-[#00C875]/40 hover:text-white",
                    )}
                  >
                    {v}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-4 pt-3 border-t border-[#1F3529] flex items-baseline justify-between">
          <div>
            {promo && (
              <span className="block text-xs text-[#94A3B8] line-through">
                {formatBRL(product.price)}
              </span>
            )}
            <span className="text-xl font-extrabold text-white">
              {formatBRL(effectivePrice(product))}
            </span>
          </div>

          {product.shopeePrice && (
            <span className="text-right text-[11px] text-[#D69A00] font-medium">
              Shopee: {formatBRL(product.shopeePrice)}
            </span>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button
            type="button"
            onClick={() => {
              addToCart(product, variation);
              toast.success("Adicionado ao carrinho!", { description: product.name });
            }}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-[#00C875] font-bold text-[#020906] hover:bg-[#00C875]/90 shadow-glow"
          >
            <Plus className="size-4" /> Carrinho
          </Button>

          {shopeeUrl ? (
            <a
              href={shopeeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#D69A00]/40 bg-[#D69A00]/10 px-3 py-2 text-xs font-bold text-[#D69A00] transition-colors hover:bg-[#D69A00]/20"
            >
              <ShoppingBag className="size-4" /> Shopee
            </a>
          ) : (
            <Button
              type="button"
              variant="outline"
              onClick={askOnWhatsApp}
              className="flex items-center justify-center gap-1.5 rounded-xl border-[#1F3529] bg-[#020906]/80 text-xs font-bold text-white hover:border-[#00C875] hover:text-[#00C875]"
            >
              <MessageCircle className="size-4" /> WhatsApp
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
