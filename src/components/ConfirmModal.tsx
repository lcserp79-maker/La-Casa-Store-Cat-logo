import { AlertTriangle, Loader2 } from "lucide-react";

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = "Sim, Excluir",
  cancelText = "Cancelar",
  isLoading = false,
}: ConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-[#1F3529] bg-[#002619] p-6 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C91F45]/20 text-[#C91F45]">
            <AlertTriangle size={20} />
          </div>
          <div>
            <h3 className="font-serif text-base font-bold text-white">{title}</h3>
            <p className="mt-1 text-xs text-[#94A3B8]">{description}</p>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            disabled={isLoading}
            onClick={onClose}
            className="rounded-xl border border-[#1F3529] bg-[#151D19] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1F3529]"
          >
            {cancelText}
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={onConfirm}
            className="flex items-center gap-2 rounded-xl bg-[#C91F45] px-4 py-2 text-xs font-bold text-white shadow-glow-red hover:bg-[#A81636] disabled:opacity-50"
          >
            {isLoading && <Loader2 size={13} className="animate-spin" />}
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
