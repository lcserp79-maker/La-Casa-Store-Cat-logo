import { useState, useEffect, type FormEvent } from "react";
import { Plus, Edit, Copy, Trash2, ExternalLink, Globe, CheckCircle } from "lucide-react";
import { AppLayout } from "@/layouts/AppLayout";
import { catalogService } from "@/services/catalogService";
import type { Catalog } from "@/types";
import { ConfirmModal } from "@/components/ConfirmModal";

export function Catalogs() {
  const [catalogs, setCatalogs] = useState<Catalog[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCatalog, setEditingCatalog] = useState<Catalog | null>(null);

  // Form
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#00C875");
  const [status, setStatus] = useState<"publicado" | "rascunho" | "arquivado">("publicado");

  const [deletingCatalog, setDeletingCatalog] = useState<Catalog | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await catalogService.listCatalogs();
      setCatalogs(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openModal = (cat?: Catalog) => {
    if (cat) {
      setEditingCatalog(cat);
      setName(cat.name);
      setSlug(cat.slug);
      setWhatsapp(cat.whatsapp);
      setPrimaryColor(cat.primaryColor || "#00C875");
      setStatus(cat.status);
    } else {
      setEditingCatalog(null);
      setName("");
      setSlug("");
      setWhatsapp("5511999999999");
      setPrimaryColor("#00C875");
      setStatus("publicado");
    }
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await catalogService.saveCatalog({
        id: editingCatalog?.id,
        name: name.trim(),
        slug: slug.trim(),
        whatsapp: whatsapp.trim(),
        primaryColor,
        status,
        isPublished: status === "publicado",
      });
      setModalOpen(false);
      await load();
    } catch (err: any) {
      alert(err.message || "Erro ao salvar catálogo.");
    }
  };

  const handleDuplicate = async (id: string) => {
    await catalogService.duplicateCatalog(id);
    await load();
  };

  const handleDelete = async () => {
    if (!deletingCatalog) return;
    setIsDeleting(true);
    try {
      await catalogService.deleteCatalog(deletingCatalog.id);
      setDeletingCatalog(null);
      await load();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-serif text-2xl font-bold text-white">Catálogos Independentes</h1>
            <p className="text-xs text-[#94A3B8]">
              Crie vitrines exclusivas com produtos selecionados e links para cada campanha
            </p>
          </div>

          <button
            onClick={() => openModal()}
            className="flex items-center gap-2 rounded-xl bg-[#00C875] px-4 py-2.5 text-xs font-bold text-[#020906] shadow-glow hover:bg-[#00B066]"
          >
            <Plus size={16} /> Novo Catálogo
          </button>
        </div>

        {loading ? (
          <div className="flex h-64 items-center justify-center rounded-2xl border border-[#1F3529] bg-[#002619]">
            <p className="text-xs text-[#94A3B8] animate-pulse">Carregando catálogos...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {catalogs.map((cat) => (
              <div
                key={cat.id}
                className="flex flex-col justify-between rounded-2xl border border-[#1F3529] bg-[#002619] p-5 transition hover:border-[#00C875]/50"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                        cat.status === "publicado"
                          ? "bg-[#00C875]/15 text-[#00C875]"
                          : "bg-[#D69A00]/15 text-[#D69A00]"
                      }`}
                    >
                      {cat.status.toUpperCase()}
                    </span>
                    <span className="text-xs font-semibold text-[#94A3B8]">
                      {cat.productCount ?? 0} produtos
                    </span>
                  </div>

                  <h3 className="mt-3 font-serif text-lg font-bold text-white">{cat.name}</h3>
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    Link direto:{" "}
                    <a
                      href={`/loja/${cat.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#00C875] hover:underline"
                    >
                      /loja/{cat.slug}
                    </a>
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#1F3529] pt-3">
                  <a
                    href={`/loja/${cat.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-xs font-bold text-[#00C875] hover:underline"
                  >
                    <ExternalLink size={13} /> Visualizar
                  </a>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleDuplicate(cat.id)}
                      title="Duplicar Catálogo"
                      className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#151D19] hover:text-white"
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      onClick={() => openModal(cat)}
                      title="Editar"
                      className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#151D19] hover:text-[#00C875]"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      onClick={() => setDeletingCatalog(cat)}
                      title="Excluir"
                      className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#151D19] hover:text-[#C91F45]"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* MODAL DE CRIAÇÃO / EDIÇÃO */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
            <div className="w-full max-w-md rounded-2xl border border-[#1F3529] bg-[#002619] p-6 shadow-2xl">
              <h2 className="font-serif text-lg font-bold text-white">
                {editingCatalog ? "Editar Catálogo" : "Novo Catálogo"}
              </h2>

              <form onSubmit={handleSave} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-white mb-1">Nome do Catálogo *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (!editingCatalog) {
                        setSlug(
                          e.target.value
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, "-")
                            .replace(/^-+|-+$/g, "")
                        );
                      }
                    }}
                    placeholder="Ex: Coleção Inverno 2026"
                    className="w-full rounded-xl border border-[#1F3529] bg-[#020906] px-3.5 py-2 text-xs text-white focus:border-[#00C875] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white mb-1">Slug URL (/loja/:slug) *</label>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="colecao-inverno-2026"
                    className="w-full rounded-xl border border-[#1F3529] bg-[#020906] px-3.5 py-2 text-xs text-white focus:border-[#00C875] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white mb-1">WhatsApp para Pedidos</label>
                  <input
                    type="text"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="5511999999999"
                    className="w-full rounded-xl border border-[#1F3529] bg-[#020906] px-3.5 py-2 text-xs text-white focus:border-[#00C875] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-white mb-1">Cor Primária</label>
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="h-9 w-full rounded-xl border border-[#1F3529] bg-[#020906] p-1 cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-white mb-1">Status</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as any)}
                      className="w-full rounded-xl border border-[#1F3529] bg-[#020906] px-3 py-2 text-xs text-white focus:border-[#00C875] focus:outline-none"
                    >
                      <option value="publicado">Publicado</option>
                      <option value="rascunho">Rascunho</option>
                      <option value="arquivado">Arquivado</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-xl border border-[#1F3529] bg-[#151D19] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1F3529]"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#00C875] px-4 py-2 text-xs font-bold text-[#020906] shadow-glow hover:bg-[#00B066]"
                  >
                    Salvar Catálogo
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <ConfirmModal
          isOpen={!!deletingCatalog}
          onClose={() => setDeletingCatalog(null)}
          onConfirm={handleDelete}
          title="Excluir Catálogo"
          description={`Deseja excluir o catálogo "${deletingCatalog?.name}"? Os produtos continuarão salvos no banco.`}
          isLoading={isDeleting}
        />
      </div>
    </AppLayout>
  );
}
