import { useMemo, useState, useEffect } from "react";
import {
  Search,
  ShoppingCart,
  X,
  Minus,
  Plus,
  Share2,
  Phone,
  ShoppingBag,
  ExternalLink,
  Sparkles,
  Store,
  MessageCircle,
} from "lucide-react";
import logoDefault from "@/assets/logo.png";
import { Button } from "@/components/Button";
import { notify } from "@/components/notify";
import { catalogService } from "@/services/catalogService";
import { formatPrice } from "@/config/brand";
import type { CartItem, Product, Catalog } from "@/types";

export function PublicCatalog({ slug }: { slug: string }) {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todas");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    const load = async () => {
      const cat = await catalogService.getCatalog(slug);
      const prods = await catalogService.listProducts();
      setCatalog(cat);
      setProducts(prods);
      catalogService.trackEvent("view", cat.id);
    };
    load();
  }, [slug]);

  const categories = useMemo(() => {
    return ["Todas", ...Array.from(new Set(products.map((p) => p.category)))];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat =
        selectedCategory === "Todas" || p.category === selectedCategory;
      const matchQuery =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchQuery;
    });
  }, [products, search, selectedCategory]);

  const addToCart = (product: Product) => {
    if (product.status === "esgotado") {
      notify.info("Produto esgotado no momento.");
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });

    notify.success(`"${product.name}" adicionado à sacola!`);
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const totalCartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const totalCartValue = cart.reduce(
    (acc, item) => acc + item.quantity * item.product.price,
    0
  );

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: catalog?.storeName || "La Casa Store",
        text: catalog?.description || "Confira o catálogo exclusivo!",
        url: window.location.href,
      });
      catalogService.trackEvent("share", catalog?.id);
    } else {
      navigator.clipboard.writeText(window.location.href);
      notify.success("Link copiado para a área de transferência!");
      catalogService.trackEvent("share", catalog?.id);
    }
  };

  const handleShopeeClick = (p: Product) => {
    catalogService.trackEvent("shopee_click", catalog?.id, p.id);
    if (p.shopeeUrl) {
      window.open(p.shopeeUrl, "_blank", "noopener,noreferrer");
    } else if (catalog?.shopeeStoreUrl) {
      window.open(catalog.shopeeStoreUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleTiktokClick = (p: Product) => {
    catalogService.trackEvent("tiktok_click", catalog?.id, p.id);
    if (p.tiktokUrl) {
      window.open(p.tiktokUrl, "_blank", "noopener,noreferrer");
    } else if (catalog?.tiktokStoreUrl) {
      window.open(catalog.tiktokStoreUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleSendOrderWhatsApp = () => {
    if (cart.length === 0) return;

    catalogService.trackEvent("whatsapp_order", catalog?.id);
    const cleanPhone = (catalog?.whatsapp || "11999990000").replace(/\D/g, "");
    const encodedMsg = catalogService.buildWhatsAppMessage(
      cart,
      catalog?.storeName || "La Casa Store"
    );

    window.open(`https://wa.me/55${cleanPhone}?text=${encodedMsg}`, "_blank");
  };

  const currentCat: Catalog = catalog || {
    id: "default",
    storeName: "La Casa Store — Oficial",
    slug: "oficial",
    description: "Casa, cozinha e decoração selecionadas com cuidado premium.",
    whatsapp: "(11) 99999-0000",
    primaryColor: "#00C875",
    secondaryColor: "#002619",
    status: "publicado",
    isPublished: true,
    productCount: products.length,
    orders: 142,
    views: 1250,
    shares: 88,
    shopeeClicks: 420,
    tiktokClicks: 310,
    shopeeStoreUrl: "https://shopee.com.br/lacasastore",
    tiktokStoreUrl: "https://tiktok.com/@lacasastore",
  };

  return (
    <div className="min-h-screen bg-[#020906] text-white selection:bg-[#00C875] selection:text-[#020906]">
      <div className="border-b border-[#143828] bg-[#002619] px-4 py-2 text-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-[#00C875] shadow-[0_0_8px_#00C875]" />
            <span className="font-semibold text-white">Catálogo Online Ativo</span>
            <span className="hidden text-[#94A3B8] sm:inline">|</span>
            <span className="hidden text-[#94A3B8] sm:inline">Envio direto via WhatsApp oficial</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 font-semibold text-[#00C875] hover:underline"
            >
              <Share2 size={13} /> Compartilhar
            </button>
            <a
              href={`https://wa.me/55${currentCat.whatsapp.replace(/\D/g, "")}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-[#94A3B8] hover:text-white"
            >
              <Phone size={12} /> {currentCat.whatsapp}
            </a>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-30 border-b border-[#1F3529] bg-[#020906]/90 px-4 py-3.5 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src={currentCat.logo || logoDefault}
              alt={currentCat.storeName}
              className="h-10 w-10 rounded-xl border border-[#1F3529] bg-[#002619] object-cover shadow-glow"
            />
            <div>
              <h1 className="font-display text-base font-bold text-white md:text-lg flex items-center gap-1.5">
                {currentCat.storeName}
              </h1>
              <p className="text-[11px] text-[#00C875] font-semibold">Loja Verificada</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center gap-2 rounded-xl border border-[#1F3529] bg-[#151D19] px-4 py-2 text-xs font-bold text-white transition hover:border-[#00C875] hover:bg-[#002619]"
            >
              <ShoppingCart size={18} className="text-[#00C875]" />
              <span className="hidden sm:inline">Sacola</span>
              {totalCartCount > 0 && (
                <span className="grid h-5 w-5 place-items-center rounded-full bg-[#00C875] text-[11px] font-black text-[#020906] shadow-[0_0_8px_#00C875]">
                  {totalCartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-[#1F3529] bg-gradient-to-b from-[#002619]/60 via-[#020906] to-[#020906] px-4 py-10 md:py-14">
        <div className="absolute inset-0 bg-[radial-gradient(#00C875_1px,transparent_1px)] [background-size:24px_24px] opacity-10" />
        <div className="relative mx-auto max-w-6xl text-center space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#00C875]/30 bg-[#002619] px-3.5 py-1 text-xs font-semibold text-[#00C875] shadow-glow">
            <Sparkles size={14} /> La Casa Store Premium
          </div>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {currentCat.storeName}
          </h2>
          <p className="mx-auto max-w-xl text-sm text-[#94A3B8] md:text-base">
            {currentCat.description}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {currentCat.shopeeStoreUrl && (
              <a
                href={currentCat.shopeeStoreUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#00B8C8]/40 bg-[#151D19] px-4 py-2 text-xs font-bold text-[#00B8C8] transition hover:bg-[#00B8C8]/10 shadow-glow-cyan"
              >
                <ShoppingBag size={15} /> Loja Oficial Shopee
              </a>
            )}
            {currentCat.tiktokStoreUrl && (
              <a
                href={currentCat.tiktokStoreUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#C91F45]/40 bg-[#151D19] px-4 py-2 text-xs font-bold text-[#C91F45] transition hover:bg-[#C91F45]/10 shadow-glow-red"
              >
                <ExternalLink size={15} /> Loja TikTok Shop
              </a>
            )}
          </div>
        </div>
      </section>

      <section className="sticky top-[61px] z-20 border-b border-[#1F3529] bg-[#020906]/95 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto max-w-6xl space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]"
              />
              <input
                className="w-full rounded-xl border border-[#1F3529] bg-[#151D19] py-2.5 pl-10 pr-4 text-xs text-white placeholder-[#7E9388] outline-none focus:border-[#00C875] focus:ring-1 focus:ring-[#00C875]"
                placeholder="Buscar produtos no catálogo..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <span className="text-xs text-[#94A3B8]">
              Mostrando <strong className="text-white">{filteredProducts.length}</strong> produtos
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                  selectedCategory === cat
                    ? "bg-[#00C875] text-[#020906] shadow-glow"
                    : "border border-[#1F3529] bg-[#151D19] text-[#94A3B8] hover:text-white hover:border-[#00C875]/40"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl p-4 md:py-8">
        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#1F3529] bg-[#151D19]/40 p-12 text-center">
            <Store size={40} className="mx-auto text-[#00C875]/60 mb-3" />
            <h3 className="font-display text-lg font-bold text-white">Nenhum produto encontrado</h3>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Tente buscar por outro termo ou escolha outra categoria acima.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filteredProducts.map((p) => (
              <div
                key={p.id}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#1F3529] bg-[#151D19] p-4 shadow-card transition-all duration-300 hover:border-[#00C875]/60 hover:shadow-glow"
              >
                <div>
                  <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#002619] border border-[#1F3529]">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />

                    <div className="absolute left-2.5 top-2.5 flex flex-col gap-1">
                      {p.featured && (
                        <span className="rounded-md bg-[#D69A00] px-2 py-0.5 text-[10px] font-black uppercase text-[#020906] shadow-glow-gold">
                          Destaque
                        </span>
                      )}
                      {p.status === "esgotado" && (
                        <span className="rounded-md bg-[#C91F45] px-2 py-0.5 text-[10px] font-bold text-white">
                          Esgotado
                        </span>
                      )}
                    </div>

                    <span className="absolute bottom-2.5 right-2.5 rounded-lg bg-[#020906]/85 px-2 py-0.5 text-[10px] font-semibold text-[#94A3B8] backdrop-blur">
                      {p.category}
                    </span>
                  </div>

                  <div className="mt-3 text-left">
                    <h3 className="font-display text-sm font-bold text-white line-clamp-1">
                      {p.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#94A3B8] line-clamp-2 leading-relaxed">
                      {p.description}
                    </p>

                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="font-display text-lg font-bold text-[#00C875]">
                        {formatPrice(p.price)}
                      </span>
                      {p.originalPrice && p.originalPrice > p.price && (
                        <span className="text-xs text-[#94A3B8] line-through">
                          {formatPrice(p.originalPrice)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-2 border-t border-[#1F3529]/60 pt-3">
                  <Button
                    onClick={() => addToCart(p)}
                    disabled={p.status === "esgotado"}
                    variant="primary"
                    size="sm"
                    className="w-full"
                  >
                    <ShoppingCart size={15} />
                    {p.status === "esgotado" ? "Esgotado" : "Adicionar à Sacola"}
                  </Button>

                  {(p.shopeeUrl || p.tiktokUrl) && (
                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      {p.shopeeUrl && (
                        <button
                          onClick={() => handleShopeeClick(p)}
                          className="flex items-center justify-center gap-1 rounded-xl border border-[#00B8C8]/30 bg-[#002619] py-1.5 text-[11px] font-semibold text-[#00B8C8] hover:bg-[#00B8C8]/10 transition"
                        >
                          <ShoppingBag size={12} /> Shopee
                        </button>
                      )}
                      {p.tiktokUrl && (
                        <button
                          onClick={() => handleTiktokClick(p)}
                          className="flex items-center justify-center gap-1 rounded-xl border border-[#C91F45]/30 bg-[#002619] py-1.5 text-[11px] font-semibold text-[#C91F45] hover:bg-[#C91F45]/10 transition"
                        >
                          <ExternalLink size={12} /> TikTok
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-sm transition-opacity">
          <div className="flex h-full w-full max-w-md flex-col justify-between border-l border-[#1F3529] bg-[#151D19] p-6 shadow-2xl">
            <div>
              <div className="flex items-center justify-between border-b border-[#1F3529] pb-4">
                <div className="flex items-center gap-2">
                  <ShoppingCart size={20} className="text-[#00C875]" />
                  <h3 className="font-display text-lg font-bold text-white">Sua Sacola</h3>
                  <span className="rounded-full bg-[#00C875]/15 px-2 py-0.5 text-xs font-bold text-[#00C875]">
                    {totalCartCount} itens
                  </span>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="rounded-lg border border-[#1F3529] p-1.5 text-[#94A3B8] hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="mt-4 max-h-[50vh] overflow-y-auto space-y-3 pr-1">
                {cart.length === 0 ? (
                  <div className="py-12 text-center text-xs text-[#94A3B8]">
                    Sua sacola está vazia. Adicione itens do catálogo!
                  </div>
                ) : (
                  cart.map(({ product, quantity }) => (
                    <div
                      key={product.id}
                      className="flex items-center gap-3 rounded-xl border border-[#1F3529] bg-[#020906] p-3"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-12 w-12 rounded-lg object-cover border border-[#1F3529]"
                      />
                      <div className="flex-1 truncate text-left">
                        <p className="font-semibold text-xs text-white truncate">{product.name}</p>
                        <p className="text-xs font-bold text-[#00C875]">
                          {formatPrice(product.price * quantity)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 rounded-lg border border-[#1F3529] bg-[#151D19] p-1">
                        <button
                          onClick={() => updateQuantity(product.id, -1)}
                          className="h-6 w-6 grid place-items-center rounded text-[#94A3B8] hover:text-white"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="w-5 text-center text-xs font-bold text-white">
                          {quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(product.id, 1)}
                          className="h-6 w-6 grid place-items-center rounded text-[#94A3B8] hover:text-white"
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(product.id)}
                        className="text-[#94A3B8] hover:text-[#C91F45] transition pl-1"
                        title="Remover"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="border-t border-[#1F3529] pt-4 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#94A3B8]">Subtotal:</span>
                <span className="font-display text-xl font-black text-[#00C875]">
                  {formatPrice(totalCartValue)}
                </span>
              </div>

              <p className="text-[11px] text-[#94A3B8] leading-tight text-center">
                Ao finalizar, a lista detalhada do pedido será aberta diretamente no WhatsApp da loja.
              </p>

              <button
                onClick={handleSendOrderWhatsApp}
                disabled={cart.length === 0}
                className="w-full flex items-center justify-center gap-2.5 rounded-xl bg-[#00C875] py-3.5 text-sm font-bold text-[#020906] transition hover:brightness-110 shadow-glow disabled:opacity-50 cursor-pointer"
              >
                <MessageCircle size={18} />
                Enviar Pedido via WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

      {totalCartCount > 0 && !isCartOpen && (
        <button
          onClick={() => setIsCartOpen(true)}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-3 rounded-full bg-[#00C875] px-5 py-3.5 font-bold text-[#020906] shadow-glow transition hover:scale-105"
        >
          <ShoppingCart size={18} />
          <span>Ver Sacola ({totalCartCount})</span>
          <span className="text-xs bg-[#020906] text-white px-2 py-0.5 rounded-full font-extrabold">
            {formatPrice(totalCartValue)}
          </span>
        </button>
      )}
    </div>
  );
}
