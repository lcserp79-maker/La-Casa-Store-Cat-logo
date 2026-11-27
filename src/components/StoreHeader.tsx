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
    if (ok) toast.success("Link do catálogo copiado!");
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
            <span className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#00C875]/40 bg-[#002619] shadow-glow">
              <img src="/logo.png" alt={config.name} className="size-8 object-contain" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-base font-extrabold tracking-tight text-white sm:text-lg">
                {config.name}
              </span>
              <span className="block truncate text-xs text-[#94A3B8]">{config.tagline}</span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <Button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative flex items-center gap-1.5 rounded-xl bg-[#00C875] text-[#020906] font-bold shadow-glow"
            >
              <ShoppingCart className="size-4" />
              <span>{cartCount}</span>
            </Button>
            <Link to="/admin">
              <Button variant="outline" size="icon" className="rounded-xl border-[#1F3529] bg-[#002619] text-[#94A3B8]">
                <Settings className="size-4" />
              </Button>
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {shopeeStore && (
            <a
              href={shopeeStore}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-xl border border-[#D69A00]/40 bg-[#D69A00]/10 px-3.5 py-2 text-xs font-bold text-[#D69A00] transition-colors hover:bg-[#D69A00]/20"
            >
              <ShoppingBag className="size-4" /> Loja Shopee
            </a>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={copyLink}
            className="hidden sm:flex items-center gap-1.5 rounded-xl border-[#1F3529] bg-[#002619] text-xs font-bold text-white hover:border-[#00C875]"
          >
            <Link2 className="size-4" /> Copiar Link
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={share}
            className="flex items-center gap-1.5 rounded-xl border-[#1F3529] bg-[#002619] text-xs font-bold text-white hover:border-[#00C875]"
          >
            <Share2 className="size-4" /> Compartilhar
          </Button>
          <Button
            type="button"
            onClick={() => setCartOpen(true)}
            className="hidden lg:flex items-center gap-2 rounded-xl bg-[#00C875] font-bold text-[#020906] hover:bg-[#00C875]/90 shadow-glow"
          >
            <ShoppingCart className="size-4" /> Carrinho ({cartCount})
          </Button>
          <Link to="/admin" className="hidden lg:block">
            <Button variant="outline" size="icon" className="rounded-xl border-[#1F3529] bg-[#002619] text-[#94A3B8] hover:text-white hover:border-[#00C875]">
              <Settings className="size-4" />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
