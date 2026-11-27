import type { ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function Modal({ isOpen, onClose, title, subtitle, children }: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-[#1F3529] bg-[#151D19] p-6 shadow-2xl">
        <div className="flex items-start justify-between border-b border-[#1F3529] pb-4">
          <div>
            <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#00C875] shadow-[0_0_8px_#00C875]" />
              {title}
            </h3>
            {subtitle && (
              <p className="mt-1 text-xs text-[#94A3B8]">{subtitle}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-[#1F3529] p-1.5 text-[#94A3B8] hover:bg-[#002619] hover:text-white transition"
          >
            <X size={16} />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}
