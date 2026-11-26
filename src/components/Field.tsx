import type { ReactNode } from "react";

export const inputClass =
  "w-full rounded-xl border bg-input/40 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}
