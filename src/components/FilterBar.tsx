import * as React from "react";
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
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          type="search"
          value={query}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => onQuery(e.target.value)}
          placeholder="Buscar por nome ou categoria…"
          aria-label="Buscar produtos"
          className="h-12 rounded-xl border-border bg-card pl-11 pr-11 text-base [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQuery("")}
            aria-label="Limpar busca"
            className="absolute right-3 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {QUICK.map((item) => {
          const Icon = item.icon;
          const active = quick === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onQuick(item.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80",
              )}
            >
              <Icon className="size-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {categories.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          <button
            type="button"
            onClick={() => onCategory(null)}
            className={cn(
              "whitespace-nowrap rounded-md px-2.5 py-1 transition-colors",
              category === null ? "bg-accent text-accent-foreground font-semibold" : "text-muted-foreground hover:text-foreground",
            )}
          >
            Todas as categorias
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onCategory(category === cat ? null : cat)}
              className={cn(
                "whitespace-nowrap rounded-md px-2.5 py-1 transition-colors",
                category === cat ? "bg-accent text-accent-foreground font-semibold" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
