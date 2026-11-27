import { useState, useEffect, type FormEvent } from "react";
import { X, Loader2, Save } from "lucide-react";
import type { Product, Category, Catalog } from "@/types";
import { MediaUploader } from "@/components/MediaUploader";

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (product: Partial<Product>, catalogIds: string[]) => Promise<void>;
  product?: Product | null;
  categories: Category[];
  catalogs: Catalog[];
}

export function ProductModal({
  isOpen,
  onClose,
  onSave,
  product,
  categories,
  catalogs,
}: ProductModalProps) {
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [brand, setBrand] = useState("La Casa Store");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState<number | "">("");
  const [promotionalPrice, setPromotionalPrice] = useState<number | "">("");
  const [categoryId, setCategoryId] = useState("");
  const [stock, setStock] = useState<number>(0);
  const [images, setImages] = useState<string[]>([]);
  const [shopeeUrl, setShopeeUrl] = useState("");
  const [tiktokUrl, setTiktokUrl] = useState("");
  const [otherUrl, setOtherUrl] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [selectedCatalogs, setSelectedCatalogs] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (product) {
      setName(product.name || "");
      setSku(product.sku || "");
      setBrand(product.brand || "La Casa Store");
      setShortDescription(product.shortDescription || "");
      setDescription(product.description || "");
      setPrice(product.price);
      setPromotionalPrice(product.promotionalPrice || "");
      setCategoryId(product.categoryId || "");
      setStock(product.stock || 0);
      setImages(product.images && product.images.length > 0 ? product.images : product.imageUrl ? [product.imageUrl] : []);
      setShopeeUrl(product.shopeeUrl || "");
      setTiktokUrl(product.tiktokUrl || "");
      setOtherUrl(product.otherUrl || "");
      setIsActive(product.isActive ?? true);
      setIsFeatured(product.isFeatured ?? false);
      setSelectedCatalogs(product.catalogIds || []);
    } else {
      setName("");
      setSku(`LCS-${Math.floor(1000 + Math.random() * 9000)}`);
      setBrand("La Casa Store");
      setShortDescription("");
      setDescription("");
      setPrice("");
      setPromotionalPrice("");
      setCategoryId(categories[0]?.id || "");
      setStock(10);
      setImages([]);
      setShopeeUrl("");
      setTiktokUrl("");
      setOtherUrl("");
      setIsActive(true);
      setIsFeatured(false);
      setSelectedCatalogs(catalogs.map((c) => c.id));
    }
    setError(null);
  }, [product, categories, catalogs, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("O nome do produto é obrigatório.");
      return;
    }
    if (price === "" || Number(price) < 0) {
      setError("Informe um preço válido.");
      return;
    }

    setIsSaving(true);
    setError(null);

    const selectedCategoryObj = categories.find((c) => c.id === categoryId);

    try {
      await onSave(
        {
          id: product?.id,
          name: name.trim(),
          sku: sku.trim(),
          brand: brand.trim(),
          shortDescription: shortDescription.trim() || undefined,
          description: description.trim(),
          price: Number(price),
          promotionalPrice: promotionalPrice !== "" ? Number(promotionalPrice) : undefined,
          categoryId: categoryId || undefined,
          category: selectedCategoryObj?.name || "Geral",
          imageUrl: images[0] || "",
          images,
          stock: Number(stock),
          shopeeUrl: shopeeUrl.trim() || undefined,
          tiktokUrl: tiktokUrl.trim() || undefined,
          otherUrl: otherUrl.trim() || undefined,
          isActive,
          status: isActive ? "ativo" : "inativo",
          isFeatured,
        },
        selectedCatalogs
      );
      onClose();
    } catch (err: any) {
      setError(err.message || "Falha ao salvar produto.");
    } finally {
      setIsSaving(false);
    }
  };

  const toggleCatalog = (catId: string) => {
    setSelectedCatalogs((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col rounded-2xl border border-[#1F3529] bg-[#002619] shadow-2xl">
        {/* CABEÇALHO */}
        <div className="flex items-center justify-between border-b border-[#1F3529] px-6 py-4">
          <div>
            <h2 className="font-serif text-lg font-bold text-white">
              {product ? "Editar Produto" : "Novo Produto"}
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Preencha os detalhes e adicione links diretos para a Shopee e TikTok Shop
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#151D19] hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* FORMULÁRIO COM ROLAGEM */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/15 p-3 text-xs text-[#FF859B]">
              {error}
            </div>
          )}

          {/* FOTOS DO PRODUTO */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#94A3B8] mb-2">
              Galeria de Fotos
            </label>
            <MediaUploader images={images} onChange={setImages} folder="products" maxFiles={8} />
          </div>

          {/* DADOS BÁSICOS */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-white mb-1">Nome do Produto *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Camiseta La Casa Oversized Black"
                className="w-full rounded-xl border border-[#1F3529] bg-[#020906] px-3.5 py-2 text-xs text-white placeholder-[#94A3B8] focus:border-[#00C875] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-white mb-1">Código SKU</label>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="LCS-001"
                className="w-full rounded-xl border border-[#1F3529] bg-[#020906] px-3.5 py-2 text-xs text-white placeholder-[#94A3B8] focus:border-[#00C875] focus:outline-none"
              />
            </div>
          </div>

          {/* VALORES E CATEGORIA */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-white mb-1">Preço Original (R$) *</label>
              <input
                type="number"
                step="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value === "" ? "" : Number(e.target.value))}
                placeholder="149.90"
                className="w-full rounded-xl border border-[#1F3529] bg-[#020906] px-3.5 py-2 text-xs text-white placeholder-[#94A3B8] focus:border-[#00C875] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-white mb-1">Preço Promocional (R$)</label>
              <input
                type="number"
                step="0.01"
                value={promotionalPrice}
                onChange={(e) =>
                  setPromotionalPrice(e.target.value === "" ? "" : Number(e.target.value))
                }
                placeholder="119.90"
                className="w-full rounded-xl border border-[#1F3529] bg-[#020906] px-3.5 py-2 text-xs text-white placeholder-[#94A3B8] focus:border-[#00C875] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-white mb-1">Categoria</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-[#1F3529] bg-[#020906] px-3.5 py-2 text-xs text-white focus:border-[#00C875] focus:outline-none"
              >
                <option value="">Selecione...</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-white mb-1">Estoque</label>
              <input
                type="number"
                value={stock}
                onChange={(e) => setStock(Number(e.target.value))}
                className="w-full rounded-xl border border-[#1F3529] bg-[#020906] px-3.5 py-2 text-xs text-white focus:border-[#00C875] focus:outline-none"
              />
            </div>
          </div>

          {/* DESCRIÇÃO CURTA E COMPLETA */}
          <div>
            <label className="block text-xs font-semibold text-white mb-1">Descrição Curta</label>
            <input
              type="text"
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="Resumo em uma linha para o card do produto"
              className="w-full rounded-xl border border-[#1F3529] bg-[#020906] px-3.5 py-2 text-xs text-white placeholder-[#94A3B8] focus:border-[#00C875] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white mb-1">Descrição Detalhada</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalhes de composição, tabela de medidas e diferenciais..."
              className="w-full rounded-xl border border-[#1F3529] bg-[#020906] px-3.5 py-2 text-xs text-white placeholder-[#94A3B8] focus:border-[#00C875] focus:outline-none"
            />
          </div>

          {/* LINKS DE MARKETPLACES */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#D69A00] mb-1">Link Shopee</label>
              <input
                type="url"
                value={shopeeUrl}
                onChange={(e) => setShopeeUrl(e.target.value)}
                placeholder="https://shopee.com.br/produto/..."
                className="w-full rounded-xl border border-[#1F3529] bg-[#020906] px-3.5 py-2 text-xs text-white placeholder-[#94A3B8] focus:border-[#00C875] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#00B8C8] mb-1">Link TikTok Shop</label>
              <input
                type="url"
                value={tiktokUrl}
                onChange={(e) => setTiktokUrl(e.target.value)}
                placeholder="https://tiktok.com/@loja/..."
                className="w-full rounded-xl border border-[#1F3529] bg-[#020906] px-3.5 py-2 text-xs text-white placeholder-[#94A3B8] focus:border-[#00C875] focus:outline-none"
              />
            </div>
          </div>

          {/* VINCULAÇÃO A CATÁLOGOS */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#94A3B8] mb-2">
              Exibir nos Catálogos
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {catalogs.map((cat) => {
                const isChecked = selectedCatalogs.includes(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleCatalog(cat.id)}
                    className={`flex items-center justify-between rounded-xl border p-3 text-left transition ${
                      isChecked
                        ? "border-[#00C875] bg-[#00C875]/10 text-white"
                        : "border-[#1F3529] bg-[#020906] text-[#94A3B8] hover:border-[#94A3B8]"
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold">{cat.name}</p>
                      <p className="text-[10px] text-[#94A3B8]">/{cat.slug}</p>
                    </div>
                    <span
                      className={`h-4 w-4 rounded border flex items-center justify-center text-[10px] ${
                        isChecked
                          ? "border-[#00C875] bg-[#00C875] text-[#020906] font-bold"
                          : "border-[#1F3529]"
                      }`}
                    >
                      {isChecked ? "✓" : ""}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* SWITCHES: ATIVO E DESTAQUE */}
          <div className="flex items-center gap-6 pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 rounded accent-[#00C875]"
              />
              <span className="text-xs font-semibold text-white">Produto Ativo na Loja</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 rounded accent-[#00C875]"
              />
              <span className="text-xs font-semibold text-white">Destaque na Vitrine</span>
            </label>
          </div>
        </form>

        {/* RODAPÉ DO MODAL */}
        <div className="flex items-center justify-end gap-3 border-t border-[#1F3529] px-6 py-4">
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            className="rounded-xl border border-[#1F3529] bg-[#151D19] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1F3529]"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={isSaving}
            onClick={handleSubmit}
            className="flex items-center gap-2 rounded-xl bg-[#00C875] px-5 py-2 text-xs font-bold text-[#020906] shadow-glow hover:bg-[#00B066] disabled:opacity-50"
          >
            {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            {isSaving ? "Salvando..." : "Salvar Produto"}
          </button>
        </div>
      </div>
    </div>
  );
}
