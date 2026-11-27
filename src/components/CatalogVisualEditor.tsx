import { useState } from "react";
import { Monitor, Tablet, Smartphone, Palette, Layout, Type, Save } from "lucide-react";
import { Button } from "@/components/Button";
import { notify } from "@/components/notify";
import { catalogService } from "@/services/catalogService";
import type { Catalog, CatalogTemplateId, VisualSettings } from "@/types";

interface Props {
  catalog: Catalog;
  onSave?: (updated: Catalog) => void;
}

const TEMPLATES: { id: CatalogTemplateId; name: string; desc: string }[] = [
  { id: "vitrine_premium", name: "Vitrine Premium", desc: "Hero com banner elegante e carrossel de novidades." },
  { id: "grade_produtos", name: "Grade de Produtos", desc: "Cards amplos com fotos de alta qualidade." },
  { id: "lista_comercial", name: "Lista Comercial", desc: "Linhas compactas otimizadas para compras em volume." },
  { id: "editorial", name: "Editorial", desc: "Estilo revista com ênfase visual e narrativa de coleção." },
  { id: "promocional", name: "Promocional", desc: "Foco em banners de desconto e preços de destaque." },
  { id: "ofertas", name: "Catálogo de Ofertas", desc: "Destaque para etiquetas promocionais e botões de compra rápida." },
];

export function CatalogVisualEditor({ catalog, onSave }: Props) {
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [templateId, setTemplateId] = useState<CatalogTemplateId>(catalog.templateId || "vitrine_premium");
  const [settings, setSettings] = useState<VisualSettings>(
    catalog.visualSettings || {
      fontFamily: "Sora",
      borderRadius: "12px",
      showBanner: true,
      showCover: true,
      showFeaturedSection: true,
      showOffersSection: true,
      primaryColor: catalog.primaryColor || "#00C875",
      secondaryColor: catalog.secondaryColor || "#002619",
      accentColor: "#00B8C8",
    }
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated: Catalog = {
        ...catalog,
        templateId,
        visualSettings: settings,
        primaryColor: settings.primaryColor,
        secondaryColor: settings.secondaryColor,
      };
      await catalogService.saveCatalog(updated);
      notify.success("Configurações visuais salvas com sucesso!");
      if (onSave) onSave(updated);
    } catch {
      notify.error("Erro ao salvar configurações visuais.");
    } finally {
      setSaving(false);
    }
  };

  const previewWidth =
    device === "mobile" ? "max-w-[375px]" : device === "tablet" ? "max-w-[768px]" : "w-full";

  return (
    <div className="flex flex-col lg:flex-row gap-6 min-h-[750px]">
      {/* Controles do Editor No-Code */}
      <div className="w-full lg:w-96 bg-[#002619] border border-[#00C875]/20 rounded-2xl p-6 flex flex-col gap-6 text-white">
        <div className="flex items-center justify-between border-b border-[#00C875]/20 pb-4">
          <div className="flex items-center gap-2">
            <Palette className="text-[#00C875]" size={20} />
            <h3 className="font-bold text-lg font-display">Editor No-Code</h3>
          </div>
          <Button onClick={handleSave} disabled={saving} className="bg-[#00C875] text-[#020906] font-bold">
            <Save size={16} className="mr-2" /> Salvar
          </Button>
        </div>

        {/* Escolha do Template */}
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-[#A3B899] mb-3 flex items-center gap-2">
            <Layout size={16} /> Modelo de Catálogo
          </label>
          <div className="grid grid-cols-1 gap-2">
            {TEMPLATES.map((t) => (
              <button
                key={t.id}
                onClick={() => setTemplateId(t.id)}
                className={`text-left p-3 rounded-xl border transition-all ${
                  templateId === t.id
                    ? "border-[#00C875] bg-[#00C875]/10 text-white"
                    : "border-white/10 hover:border-white/30 text-white/70"
                }`}
              >
                <div className="font-bold text-sm text-[#00C875]">{t.name}</div>
                <div className="text-xs text-[#A3B899] mt-0.5">{t.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Cores e Estilo */}
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-[#A3B899] mb-3 flex items-center gap-2">
            <Type size={16} /> Paleta & Visual
          </label>
          <div className="space-y-4">
            <div>
              <span className="text-xs text-white/80">Cor Primária</span>
              <div className="flex items-center gap-3 mt-1">
                <input
                  type="color"
                  value={settings.primaryColor}
                  onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                  className="w-10 h-10 rounded border border-white/20 bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={settings.primaryColor}
                  onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                  className="bg-[#020906] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white w-28"
                />
              </div>
            </div>

            <div>
              <span className="text-xs text-white/80">Raio de Borda</span>
              <select
                value={settings.borderRadius}
                onChange={(e) => setSettings({ ...settings, borderRadius: e.target.value as any })}
                className="w-full mt-1 bg-[#020906] border border-white/10 rounded-lg p-2 text-xs text-white"
              >
                <option value="0px">Sem borda (Reto)</option>
                <option value="8px">Discreto (8px)</option>
                <option value="12px">Padrão Suave (12px)</option>
                <option value="24px">Arredondado Moderno (24px)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Seções Ativas */}
        <div className="space-y-3">
          <label className="text-xs font-bold uppercase tracking-wider text-[#A3B899]">Seções do Catálogo</label>
          <div className="flex items-center justify-between text-xs">
            <span>Exibir Banner Superior</span>
            <input
              type="checkbox"
              checked={settings.showBanner}
              onChange={(e) => setSettings({ ...settings, showBanner: e.target.checked })}
              className="accent-[#00C875] w-4 h-4 cursor-pointer"
            />
          </div>
          <div className="flex items-center justify-between text-xs">
            <span>Seção de Destaques</span>
            <input
              type="checkbox"
              checked={settings.showFeaturedSection}
              onChange={(e) => setSettings({ ...settings, showFeaturedSection: e.target.checked })}
              className="accent-[#00C875] w-4 h-4 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Pré-visualização Responsiva ao Vivo */}
      <div className="flex-1 bg-[#020906] border border-[#00C875]/20 rounded-2xl p-6 flex flex-col items-center">
        {/* Barra de Dispositivos */}
        <div className="flex items-center gap-3 bg-[#002619] px-4 py-2 rounded-xl mb-6 border border-white/10">
          <button
            onClick={() => setDevice("desktop")}
            className={`p-2 rounded-lg transition-all ${
              device === "desktop" ? "bg-[#00C875] text-[#020906]" : "text-white/60 hover:text-white"
            }`}
            title="Desktop"
          >
            <Monitor size={18} />
          </button>
          <button
            onClick={() => setDevice("tablet")}
            className={`p-2 rounded-lg transition-all ${
              device === "tablet" ? "bg-[#00C875] text-[#020906]" : "text-white/60 hover:text-white"
            }`}
            title="Tablet"
          >
            <Tablet size={18} />
          </button>
          <button
            onClick={() => setDevice("mobile")}
            className={`p-2 rounded-lg transition-all ${
              device === "mobile" ? "bg-[#00C875] text-[#020906]" : "text-white/60 hover:text-white"
            }`}
            title="Celular"
          >
            <Smartphone size={18} />
          </button>
        </div>

        {/* Moldura de Pré-visualização */}
        <div
          className={`transition-all duration-300 w-full ${previewWidth} bg-[#020906] border border-white/10 rounded-2xl overflow-hidden shadow-2xl min-h-[500px] flex flex-col`}
          style={{ borderRadius: settings.borderRadius }}
        >
          {settings.showBanner && (
            <div
              className="h-32 bg-cover bg-center flex items-end p-4 relative"
              style={{
                backgroundImage: `url(${
                  catalog.bannerUrl ||
                  "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80"
                })`,
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-[#020906] to-transparent" />
              <div className="relative z-10 text-white">
                <h4 className="font-bold text-lg">{catalog.name}</h4>
                <p className="text-xs text-white/80">{catalog.description}</p>
              </div>
            </div>
          )}

          <div className="p-4 flex-1">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <span className="text-xs font-bold text-[#00C875]">Modelo: {templateId}</span>
              <span className="text-xs text-[#A3B899]">/loja/{catalog.slug}</span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="bg-[#002619] p-3 border border-white/10 flex flex-col gap-2"
                  style={{ borderRadius: settings.borderRadius }}
                >
                  <div className="w-full h-24 bg-white/5 rounded flex items-center justify-center text-xs text-white/40">
                    Foto Produto {i}
                  </div>
                  <div className="text-xs font-semibold text-white">Item Demonstrativo #{i}</div>
                  <div className="text-xs font-bold text-[#00C875]">R$ 89,90</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
