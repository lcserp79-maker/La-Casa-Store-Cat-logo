import { Flame, LayoutGrid, Search, ShoppingBag, Sparkles, X } from "lucide-react";
import type { ComponentType } from "react";
import { Input } from "@/components/ui/input";
import type { QuickFilter } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";

const QUICK: { id: QuickFilter; label: string; icon: ComponentType<{ className?: string }> }[] = [
  { id: "todos", label: "Todos", icon: LayoutGrid },
  { id: "promocoes", label: "Promoções", icon: Flame },
  { id: "novidades", label: "Novidades", icon: Sparkles },
  { id: "shopee", label: "Na Shopee", icon: ShoppingBag },
];

interface Props {
  query: string;
  onQuery: (value: string) => void;
  quick: QuickFilter;
  onQuick: (value: QuickFilter) => void;
  category: string | null;
  onCategory: (value: string | null) => void;
  categories: string[];
}

export function FilterBar({ query, onQuery, quick, onQuick, category, onCategory, categories }: Props) {
  return (
    <section aria-label="Busca e filtros" className="space-y-3">
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#94A3B8]" aria-hidden />
        <Input
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Buscar produtos por nome ou categoria..."
          aria-label="Buscar produtos"
          className="h-12 rounded-xl border-[#1F3529] bg-[#002619] pl-11 pr-11 text-base text-white placeholder:text-[#94A3B8]/60 focus:border-[#00C875]"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQuery("")}
            aria-label="Limpar busca"
            className="absolute right-3 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-[#94A3B8] hover:bg-[#020906] hover:text-white"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap">
        {QUICK.map(({ id, label, icon: Icon }) => {
          const active = quick === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => onQuick(id)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-all",
                active
                  ? "border-[#00C875] bg-[#00C875] text-[#020906] font-bold shadow-glow"
                  : "border-[#1F3529] bg-[#002619] text-[#94A3B8] hover:border-[#00C875]/40 hover:text-white",
              )}
            >
              <Icon className="size-3.5" />
              {label}
            </button>
          );
        })}
      </div>

      {categories.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap">
          <button
            type="button"
            onClick={() => onCategory(null)}
            className={cn(
              "shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all",
              category === null
                ? "border-[#00B8C8] bg-[#00B8C8]/15 text-[#00B8C8] font-bold"
                : "border-[#1F3529] bg-[#020906] text-[#94A3B8] hover:text-white",
            )}
          >
            Todas Categorias
          </button>
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => onCategory(c === category ? null : c)}
              className={cn(
                "shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all",
                c === category
                  ? "border-[#00B8C8] bg-[#00B8C8]/15 text-[#00B8C8] font-bold"
                  : "border-[#1F3529] bg-[#020906] text-[#94A3B8] hover:text-white",
              )}
            >
              {c}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
