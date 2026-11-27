import { useState } from "react";
import {
  X,
  Copy,
  Check,
  QrCode,
  Download,
  Share2,
  ExternalLink,
  MessageCircle,
  Image as ImageIcon,
  FileText,
} from "lucide-react";
import type { Catalog, Product } from "@/types";
import { sharingService } from "@/services/sharingService";
import { pdfService } from "@/services/pdfService";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  catalog: Catalog | null;
  products?: Product[];
}

export function ShareModal({ isOpen, onClose, catalog, products = [] }: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"link" | "qr" | "arts" | "pdf">("link");
  const [artFormat, setArtFormat] = useState<"feed" | "story" | "banner">("feed");
  const [generatingArt, setGeneratingArt] = useState(false);
  const [artPreview, setArtPreview] = useState<string | null>(null);

  if (!isOpen || !catalog) return null;

  const publicUrl = sharingService.getPublicUrl(catalog.slug);
  const qrCodeUrl = sharingService.getQrCodeUrl(catalog.slug, 320);

  const handleCopy = async () => {
    const ok = await sharingService.copyLink(catalog.slug);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleNativeShare = () => {
    sharingService.share(catalog);
  };

  const handleGenerateArt = async (format: "feed" | "story" | "banner") => {
    setArtFormat(format);
    setGeneratingArt(true);
    try {
      const dataUrl = await sharingService.generatePromotionalCard(catalog, format);
      setArtPreview(dataUrl);
    } finally {
      setGeneratingArt(false);
    }
  };

  const handleDownloadQr = () => {
    const link = document.createElement("a");
    link.href = qrCodeUrl;
    link.download = `qrcode-lacasa-${catalog.slug}.png`;
    link.target = "_blank";
    link.click();
  };

  const handleDownloadArt = () => {
    if (!artPreview) return;
    const link = document.createElement("a");
    link.href = artPreview;
    link.download = `arte-${artFormat}-lacasa-${catalog.slug}.png`;
    link.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-[#1F3529] bg-[#002619] p-6 shadow-2xl text-white">
        {/* Cabeçalho */}
        <div className="flex items-start justify-between border-b border-[#1F3529] pb-4">
          <div>
            <h3 className="font-serif text-lg font-bold text-white flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#00C875] shadow-glow" />
              Compartilhar Catálogo
            </h3>
            <p className="mt-1 text-xs text-[#94A3B8]">
              {catalog.name} • <span className="text-[#00C875]">/loja/{catalog.slug}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-[#1F3529] p-1.5 text-[#94A3B8] hover:bg-[#151D19] hover:text-white transition"
          >
            <X size={16} />
          </button>
        </div>

        {/* Abas de Navegação */}
        <div className="mt-4 flex border-b border-[#1F3529]">
          <button
            onClick={() => setActiveTab("link")}
            className={`flex items-center gap-2 border-b-2 px-3 py-2 text-xs font-semibold transition ${
              activeTab === "link"
                ? "border-[#00C875] text-[#00C875]"
                : "border-transparent text-[#94A3B8] hover:text-white"
            }`}
          >
            <Share2 size={14} /> Link & Redes
          </button>
          <button
            onClick={() => setActiveTab("qr")}
            className={`flex items-center gap-2 border-b-2 px-3 py-2 text-xs font-semibold transition ${
              activeTab === "qr"
                ? "border-[#00C875] text-[#00C875]"
                : "border-transparent text-[#94A3B8] hover:text-white"
            }`}
          >
            <QrCode size={14} /> QR Code
          </button>
          <button
            onClick={() => {
              setActiveTab("arts");
              if (!artPreview) handleGenerateArt("feed");
            }}
            className={`flex items-center gap-2 border-b-2 px-3 py-2 text-xs font-semibold transition ${
              activeTab === "arts"
                ? "border-[#00C875] text-[#00C875]"
                : "border-transparent text-[#94A3B8] hover:text-white"
            }`}
          >
            <ImageIcon size={14} /> Artes Promo
          </button>
          <button
            onClick={() => setActiveTab("pdf")}
            className={`flex items-center gap-2 border-b-2 px-3 py-2 text-xs font-semibold transition ${
              activeTab === "pdf"
                ? "border-[#00C875] text-[#00C875]"
                : "border-transparent text-[#94A3B8] hover:text-white"
            }`}
          >
            <FileText size={14} /> PDF A4
          </button>
        </div>

        {/* Aba 1: Link & Redes */}
        {activeTab === "link" && (
          <div className="mt-4 space-y-4">
            <div>
              <label className="text-[11px] font-semibold uppercase text-[#94A3B8]">Link Direto</label>
              <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-[#1F3529] bg-[#020906] p-2">
                <input
                  type="text"
                  readOnly
                  value={publicUrl}
                  className="flex-1 bg-transparent text-xs text-white outline-none select-all"
                />
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 rounded-lg bg-[#00C875] px-3 py-1.5 text-xs font-bold text-[#020906] hover:bg-[#00B066] transition"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? "Copiado!" : "Copiar"}
                </button>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <span className="text-[11px] font-semibold uppercase text-[#94A3B8]">Compartilhar Rápido</span>
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={sharingService.getWhatsAppShareUrl(catalog)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#1F3529] bg-[#151D19] p-2.5 text-xs font-bold text-[#25D366] hover:bg-[#25D366]/10 transition"
                >
                  <MessageCircle size={15} /> WhatsApp
                </a>
                <button
                  onClick={handleNativeShare}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#1F3529] bg-[#151D19] p-2.5 text-xs font-bold text-[#00C875] hover:bg-[#00C875]/10 transition"
                >
                  <Share2 size={15} /> Compartilhar
                </button>
              </div>
            </div>

            <div className="pt-2">
              <a
                href={publicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full rounded-xl border border-[#1F3529] bg-[#020906] p-2 text-xs font-semibold text-[#94A3B8] hover:text-white hover:border-[#00C875] transition"
              >
                <ExternalLink size={14} /> Abrir Vitrine Pública no Navegador
              </a>
            </div>
          </div>
        )}

        {/* Aba 2: QR Code */}
        {activeTab === "qr" && (
          <div className="mt-4 flex flex-col items-center space-y-4">
            <div className="rounded-2xl border-2 border-[#00C875] bg-[#020906] p-4 shadow-glow">
              <img
                src={qrCodeUrl}
                alt={`QR Code ${catalog.name}`}
                className="h-48 w-48 rounded-lg"
              />
            </div>
            <p className="text-center text-xs text-[#94A3B8]">
              Aponte a câmera para abrir diretamente a vitrine no celular.
            </p>
            <button
              onClick={handleDownloadQr}
              className="flex items-center gap-2 rounded-xl bg-[#00C875] px-4 py-2 text-xs font-bold text-[#020906] hover:bg-[#00B066] transition shadow-glow"
            >
              <Download size={15} /> Baixar QR Code (PNG)
            </button>
          </div>
        )}

        {/* Aba 3: Artes Promocionais */}
        {activeTab === "arts" && (
          <div className="mt-4 space-y-3">
            <div className="flex gap-2">
              {(["feed", "story", "banner"] as const).map((fmt) => (
                <button
                  key={fmt}
                  onClick={() => handleGenerateArt(fmt)}
                  className={`flex-1 rounded-xl border py-1.5 text-xs font-bold capitalize transition ${
                    artFormat === fmt
                      ? "border-[#00C875] bg-[#00C875]/15 text-[#00C875]"
                      : "border-[#1F3529] bg-[#020906] text-[#94A3B8] hover:text-white"
                  }`}
                >
                  {fmt === "feed" ? "Feed (1:1)" : fmt === "story" ? "Stories (9:16)" : "Banner (16:9)"}
                </button>
              ))}
            </div>

            {generatingArt ? (
              <div className="flex h-44 items-center justify-center rounded-xl border border-[#1F3529] bg-[#020906]">
                <p className="text-xs text-[#00C875] animate-pulse">Renderizando arte promocional...</p>
              </div>
            ) : artPreview ? (
              <div className="flex flex-col items-center space-y-3">
                <div className="max-h-52 overflow-hidden rounded-xl border border-[#1F3529] bg-[#020906] p-2">
                  <img
                    src={artPreview}
                    alt="Arte Promocional"
                    className="max-h-48 w-auto rounded object-contain"
                  />
                </div>
                <button
                  onClick={handleDownloadArt}
                  className="flex items-center gap-2 rounded-xl bg-[#00C875] px-4 py-2 text-xs font-bold text-[#020906] hover:bg-[#00B066] transition shadow-glow"
                >
                  <Download size={15} /> Baixar Arte em Alta Resolução
                </button>
              </div>
            ) : null}
          </div>
        )}

        {/* Aba 4: PDF A4 */}
        {activeTab === "pdf" && (
          <div className="mt-4 space-y-4 text-center">
            <div className="rounded-2xl border border-[#1F3529] bg-[#020906] p-6">
              <FileText size={36} className="mx-auto text-[#00C875]" />
              <h4 className="mt-2 font-serif text-sm font-bold text-white">Catálogo Impresso / PDF A4</h4>
              <p className="mt-1 text-xs text-[#94A3B8]">
                Gera um documento diagramado em formato A4 com capa, fotos grandes, preços e links clicáveis para compra direta.
              </p>
            </div>
            <button
              onClick={() => pdfService.generateCatalogPrint(catalog, products)}
              className="flex items-center justify-center gap-2 w-full rounded-xl bg-[#00C875] px-4 py-2.5 text-xs font-bold text-[#020906] hover:bg-[#00B066] transition shadow-glow"
            >
              <Download size={15} /> Abrir & Salvar Catálogo em PDF
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
