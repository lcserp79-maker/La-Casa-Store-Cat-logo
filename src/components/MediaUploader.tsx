import { useState, useRef, type ChangeEvent, type DragEvent } from "react";
import { Upload, X, Star, Loader2, AlertCircle } from "lucide-react";
import { storageService, type StorageFolder } from "@/services/storageService";

interface MediaUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  folder?: StorageFolder;
  maxFiles?: number;
}

export function MediaUploader({
  images,
  onChange,
  folder = "products",
  maxFiles = 8,
}: MediaUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErrorMessage(null);

    const availableSlots = maxFiles - images.length;
    if (availableSlots <= 0) {
      setErrorMessage(`Limite máximo de ${maxFiles} imagens atingido.`);
      return;
    }

    const filesToUpload = Array.from(files).slice(0, availableSlots);
    setIsUploading(true);
    setProgress(10);

    const uploadedUrls: string[] = [];

    try {
      for (let i = 0; i < filesToUpload.length; i++) {
        const file = filesToUpload[i];
        if (!file) continue;
        const res = await storageService.uploadImage(file, folder, (p) => {
          const stepProgress = Math.round(((i + p / 100) / filesToUpload.length) * 100);
          setProgress(stepProgress);
        });
        uploadedUrls.push(res.url);
      }
      onChange([...images, ...uploadedUrls]);
    } catch (err: any) {
      setErrorMessage(err.message || "Erro ao realizar upload da imagem.");
    } finally {
      setIsUploading(false);
      setProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
  };

  const setCoverImage = (index: number) => {
    if (index === 0) return;
    const item = images[index];
    if (!item) return;
    const reordered = [item, ...images.filter((_, i) => i !== index)];
    onChange(reordered);
  };

  const removeImage = async (index: number) => {
    const urlToRemove = images[index];
    const filtered = images.filter((_, i) => i !== index);
    onChange(filtered);
    if (urlToRemove) {
      await storageService.deleteImage(urlToRemove);
    }
  };

  return (
    <div className="space-y-3">
      {errorMessage && (
        <div className="flex items-center gap-2 rounded-lg border border-[#C91F45]/40 bg-[#C91F45]/10 p-2.5 text-xs text-[#FF859B]">
          <AlertCircle size={14} />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* ÁREA DE DRAG AND DROP */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#1F3529] bg-[#020906] p-6 text-center transition-all hover:border-[#00C875] hover:bg-[#002619]/30"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/svg+xml"
          multiple
          onChange={handleFileChange}
          className="hidden"
        />

        {isUploading ? (
          <div className="flex flex-col items-center">
            <Loader2 size={28} className="animate-spin text-[#00C875]" />
            <p className="mt-2 text-xs font-semibold text-white">Otimizando e enviando foto...</p>
            <div className="mt-2 h-1.5 w-44 rounded-full bg-[#151D19]">
              <div
                className="h-full rounded-full bg-[#00C875] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="mt-1 text-[10px] text-[#94A3B8]">{progress}%</span>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#151D19] text-[#00C875]">
              <Upload size={18} />
            </div>
            <p className="mt-2 text-xs font-semibold text-white">
              Arraste fotos aqui ou <span className="text-[#00C875]">clique para selecionar</span>
            </p>
            <p className="mt-0.5 text-[11px] text-[#94A3B8]">
              PNG, JPG, WEBP ou SVG até 5MB ({images.length}/{maxFiles} fotos)
            </p>
          </div>
        )}
      </div>

      {/* GRADE DE MINIATURAS */}
      {images.length > 0 && (
        <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6">
          {images.map((imgUrl, idx) => {
            const isCover = idx === 0;
            return (
              <div
                key={imgUrl + idx}
                className={`group relative aspect-square overflow-hidden rounded-xl border bg-[#151D19] ${
                  isCover ? "border-[#00C875] ring-2 ring-[#00C875]/30" : "border-[#1F3529]"
                }`}
              >
                <img src={imgUrl} alt="Foto do produto" className="h-full w-full object-cover" />

                {/* BADGE DE CAPA */}
                {isCover && (
                  <span className="absolute bottom-1 left-1 rounded bg-[#00C875] px-1.5 py-0.5 text-[9px] font-bold text-[#020906]">
                    Principal
                  </span>
                )}

                {/* BOTÕES DE CONTROLE AO PASSAR O MOUSE */}
                <div className="absolute inset-0 flex items-center justify-center gap-1 bg-[#020906]/70 opacity-0 backdrop-blur-xs transition group-hover:opacity-100">
                  {!isCover && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCoverImage(idx);
                      }}
                      title="Definir como foto principal"
                      className="rounded-md bg-[#151D19] p-1.5 text-white hover:bg-[#00C875] hover:text-[#020906]"
                    >
                      <Star size={12} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeImage(idx);
                    }}
                    title="Remover foto"
                    className="rounded-md bg-[#151D19] p-1.5 text-[#FF859B] hover:bg-[#C91F45] hover:text-white"
                  >
                    <X size={12} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
