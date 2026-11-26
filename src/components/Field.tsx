import type { ReactNode } from "react";

interface FieldProps {
  label: string;
  error?: string;
  children: ReactNode;
}

export function Field({ label, error, children }: FieldProps) {
  return (
    <div className="space-y-1.5 text-left">
      <label className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
        {label}
      </label>
      {children}
      {error && <span className="block text-[11px] text-[#C91F45]">{error}</span>}
    </div>
  );
}
