import { Link } from "@tanstack/react-router";
import { Link2, Settings, Share2, ShoppingBag, ShoppingCart, Store } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { copyText } from "@/lib/catalog/clipboard";
import { buildShareUrl, safeUrl } from "@/lib/catalog/logic";
import { useCatalog } from "./CatalogProvider";
import { ProductImage } from "./ProductImage";

export function StoreHeader() {
  const { config, cartCount, setCartOpen } = useCatalog();
  const shopeeStore = safeUrl(config.shopeeStoreUrl);
  const catalogUrl = () => `${window.location.origin}/`;

  const copyLink = async () => {
    const ok = await copyText(catalogUrl());
    if (ok) toast.success("Link do catálogo copiado!", { description: "Cole no WhatsApp ou nas redes sociais." });
    else toast.error("Não foi possível copiar o link.");
  };

  const share = () => {
    const text = `Confira o catálogo online da loja *${config.name}*: ${catalogUrl()}`;
    window.open(buildShareUrl(text), "_blank", "noopener,noreferrer");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#1F3529] bg-[#020906]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center justify-between gap-3">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <span className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#00C875] to-[#002619] text-[#020906] shadow-[0_0_15px_rgba(0,200,117,0.3)] ring-1 ring-[#00C875]/40">
              {safeUrl(config.logoUrl) ? (
                <ProductImage src={config.logoUrl ?? "/logo.png"} alt={`Logotipo ${config.name}`} className="size-full" />
              ) : (
                <Store className="size-5 text-white" aria-hidden />
              )}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-base font-extrabold tracking-tight font-sora text-white sm:text-lg">
                {config.name}
              </span>
              <span className="block truncate text-xs text-[#94A3B8]">{config.tagline}</span>
            </span>
          </Link>
          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <CartButton count={cartCount} onClick={() => setCartOpen(true)} />
            <AdminButton />
          </div>
        </div>

        <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <Button variant="outline" size="sm" onClick={copyLink} className="shrink-0 border-[#1F3529] bg-[#002619] hover:bg-[#003824] text-white">
            <Link2 aria-hidden className="mr-1.5 size-4 text-[#00C875]" /> Copiar link
          </Button>
          <Button variant="outline" size="sm" onClick={share} className="shrink-0 border-[#1F3529] bg-[#002619] hover:bg-[#003824] text-white">
            <Share2 aria-hidden className="mr-1.5 size-4 text-[#00B8C8]" /> Compartilhar
          </Button>
          {shopeeStore && (
            <Button asChild size="sm" className="shrink-0 bg-[#EE4D2D] hover:bg-[#D73211] text-white font-bold">
              <a href={shopeeStore} target="_blank" rel="noopener noreferrer">
                <ShoppingBag aria-hidden className="mr-1.5 size-4" /> Loja na Shopee
              </a>
            </Button>
          )}
          <div className="hidden items-center gap-2 lg:flex">
            <CartButton count={cartCount} onClick={() => setCartOpen(true)} />
            <AdminButton />
          </div>
        </div>
      </div>
    </header>
  );
}

function CartButton({ count, onClick }: { count: number; onClick: () => void }) {
  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={onClick}
      className="relative shrink-0 border border-[#1F3529] bg-[#002619] hover:bg-[#003824] text-white"
      aria-label={`Abrir carrinho, ${count} ${count === 1 ? "item" : "itens"}`}
    >
      <ShoppingCart aria-hidden className="mr-1.5 size-4 text-[#00C875]" />
      <span className="hidden sm:inline">Carrinho</span>
      <span
        className={
          "ml-1.5 flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums " +
          (count > 0 ? "bg-[#00C875] text-[#020906]" : "bg-[#020906] text-[#94A3B8] border border-[#1F3529]")
        }
      >
        {count}
      </span>
    </Button>
  );
}

function AdminButton() {
  return (
    <Button asChild variant="ghost" size="sm" className="shrink-0 text-[#94A3B8] hover:text-white hover:bg-[#002619]">
      <Link to="/admin" aria-label="Painel administrativo">
        <Settings aria-hidden className="mr-1.5 size-4" />
        <span className="hidden sm:inline">Painel</span>
      </Link>
    </Button>
  );
}
