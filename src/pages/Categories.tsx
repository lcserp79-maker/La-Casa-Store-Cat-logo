import { useState, useEffect, type FormEvent } from "react";
import { Plus, Edit, Trash2, Layers, AlertCircle, Loader2 } from "lucide-react";
import { AppLayout } from "@/layouts/AppLayout";
import { categoryService } from "@/services/categoryService";
import type { Category } from "@/types";
import { ConfirmModal } from "@/components/ConfirmModal";

export function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await categoryService.listCategories();
      setCategories(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openModal = (cat?: Category) => {
    if (cat) {
      setEditingCategory(cat);
      setName(cat.name);
      setDescription(cat.description || "");
    } else {
      setEditingCategory(null);
      setName("");
      setDescription("");
    }
    setErrorMsg(null);
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsSaving(true);
    setErrorMsg(null);
    try {
      await categoryService.saveCategory({
        id: editingCategory?.id,
        name: name.trim(),
        description: description.trim() || undefined,
        isActive: true,
      });
      setModalOpen(false);
      await load();
    } catch (err: any) {
      setErrorMsg(err.message || "Erro ao salvar categoria.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingCategory) return;
    setIsDeleting(true);
    try {
      await categoryService.deleteCategory(deletingCategory.id);
      setDeletingCategory(null);
      await load();
    } catch (err: any) {
      alert(err.message || "Erro ao excluir categoria.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-serif text-2xl font-bold text-white">Categorias & Seções</h1>
            <p className="text-xs text-[#94A3B8]">
              Organize os produtos por categorias reutilizáveis em múltiplos catálogos
            </p>
          </div>

          <button
            onClick={() => openModal()}
            className="flex items-center gap-2 rounded-xl bg-[#00C875] px-4 py-2.5 text-xs font-bold text-[#020906] shadow-glow hover:bg-[#00B066]"
          >
            <Plus size={16} /> Nova Categoria
          </button>
        </div>

        {/* LISTAGEM */}
        {loading ? (
          <div className="flex h-64 items-center justify-center rounded-2xl border border-[#1F3529] bg-[#002619]">
            <p className="text-xs text-[#94A3B8] animate-pulse">Carregando categorias...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex flex-col justify-between rounded-2xl border border-[#1F3529] bg-[#002619] p-5 transition hover:border-[#00C875]/40"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#151D19] text-[#00C875]">
                      <Layers size={18} />
                    </span>
                    <span className="rounded-md bg-[#151D19] px-2 py-0.5 text-[10px] font-bold text-[#00C875]">
                      {cat.productCount ?? 0} produto(s)
                    </span>
                  </div>

                  <h3 className="mt-4 font-serif text-base font-bold text-white">{cat.name}</h3>
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    {cat.description || "Sem descrição definida."}
                  </p>
                  <p className="mt-2 text-[10px] text-[#94A3B8]">Slug: /{cat.slug}</p>
                </div>

                <div className="mt-5 flex items-center justify-end gap-2 border-t border-[#1F3529] pt-3">
                  <button
                    onClick={() => openModal(cat)}
                    className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#151D19] hover:text-[#00C875]"
                  >
                    <Edit size={14} />
                  </button>
                  <button
                    onClick={() => setDeletingCategory(cat)}
                    className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#151D19] hover:text-[#C91F45]"
                  >
                    <Trash2 size={14} />
                  </button>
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
                {editingCategory ? "Editar Categoria" : "Nova Categoria"}
              </h2>

              {errorMsg && (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#C91F45]/40 bg-[#C91F45]/15 p-2.5 text-xs text-[#FF859B]">
                  <AlertCircle size={14} />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSave} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-white mb-1">Nome *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Casacos de Inverno"
                    className="w-full rounded-xl border border-[#1F3529] bg-[#020906] px-3.5 py-2 text-xs text-white focus:border-[#00C875] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white mb-1">Descrição</label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Descrição para auxílio no catálogo..."
                    className="w-full rounded-xl border border-[#1F3529] bg-[#020906] px-3.5 py-2 text-xs text-white focus:border-[#00C875] focus:outline-none"
                  />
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
                    disabled={isSaving}
                    className="flex items-center gap-2 rounded-xl bg-[#00C875] px-4 py-2 text-xs font-bold text-[#020906] shadow-glow hover:bg-[#00B066]"
                  >
                    {isSaving && <Loader2 size={13} className="animate-spin" />}
                    Salvar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL DE EXCLUSÃO */}
        <ConfirmModal
          isOpen={!!deletingCategory}
          onClose={() => setDeletingCategory(null)}
          onConfirm={handleDelete}
          title="Excluir Categoria"
          description={`Deseja excluir a categoria "${deletingCategory?.name}"? A exclusão só ocorrerá se não houver produtos associados.`}
          isLoading={isDeleting}
        />
      </div>
    </AppLayout>
  );
}
