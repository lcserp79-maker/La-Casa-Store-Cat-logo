import { Sparkles } from "lucide-react";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className="grid h-8 w-8 place-items-center rounded-xl border border-[#00C875]/40 bg-[#002619] text-[#00C875] shadow-glow">
        <Sparkles size={16} />
      </div>
      <div>
        <span className="font-display text-sm font-black tracking-tight text-white">
          LA CASA <span className="text-[#00C875]">STORE</span>
        </span>
        <span className="block text-[9px] font-bold tracking-widest uppercase text-[#94A3B8]">
          Catálogos Digitais
        </span>
      </div>
    </div>
  );
}
