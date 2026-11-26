import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export type DropdownItem = { label: string; icon?: LucideIcon; onSelect: () => void; danger?: boolean } | "separator";

export function Dropdown({ trigger, label, items, align = "end" }: { trigger: ReactNode; label?: string; items: DropdownItem[]; align?: "start" | "end" }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align={align} className="min-w-52 rounded-xl p-1.5 shadow-elevated">
        {label && <DropdownMenuLabel className="text-xs uppercase tracking-wider text-muted-foreground">{label}</DropdownMenuLabel>}
        {items.map((it, i) => it === "separator" ? <DropdownMenuSeparator key={i} /> : (
          <DropdownMenuItem key={it.label} onSelect={it.onSelect}
            className={`cursor-pointer gap-2 rounded-lg py-2 ${it.danger ? "text-destructive focus:text-destructive" : ""}`}>
            {it.icon && <it.icon size={16} />} {it.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
