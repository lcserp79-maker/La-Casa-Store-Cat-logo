import { Link } from "@tanstack/react-router";
import { LayoutDashboard, Settings, Package, Store } from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/configuracao", label: "Configuração", icon: Settings },
  { to: "/produtos", label: "Produtos", icon: Package },
] as const;

export function AppLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-h-screen md:flex">
      <aside className="border-b bg-sidebar p-4 md:min-h-screen md:w-64 md:border-b-0 md:border-r">
        <Logo />
        <nav className="mt-6 flex gap-1 overflow-x-auto md:flex-col">
          {nav.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} activeOptions={{ exact: true }}
              className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-accent"
              activeProps={{ className: "bg-primary/15 font-semibold text-primary" }}>
              <Icon size={18} /> {label}
            </Link>
          ))}
          <Link to="/loja/$slug" params={{ slug: "alacasa" }}
            className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-accent">
            <Store size={18} /> Ver loja pública
          </Link>
        </nav>
      </aside>
      <main className="flex-1 p-5 md:p-8">
        <h1 className="font-display text-2xl font-bold md:text-3xl">{title}</h1>
        <div className="mt-6">{children}</div>
      </main>
    </div>
  );
}
