import { Link, useLocation } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Package,
  Settings,
  ExternalLink,
  ChevronRight,
  Database,
  Menu,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { Badge } from "@/components/Badge";

interface AppLayoutProps {
  children: ReactNode;
  activeCatalogSlug?: string;
}

export function AppLayout({ children, activeCatalogSlug = "outono-inverno" }: AppLayoutProps) {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigation = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Produtos", href: "/produtos", icon: Package },
    { name: "Configurações", href: "/configuracao", icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-[#020906] text-white">
      {/* SIDEBAR DESKTOP */}
      <aside className="hidden w-64 flex-col justify-between border-r border-[#1F3529] bg-[#002619] p-5 md:flex">
        <div>
          <Logo />

          <div className="mt-8">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8]">
              Navegação Principal
            </span>
            <nav className="mt-3 space-y-1.5">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all ${
                      isActive
                        ? "bg-[#00C875] text-[#020906] font-bold shadow-glow"
                        : "text-[#94A3B8] hover:bg-[#151D19] hover:text-white"
                    }`}
                  >
                    <Icon size={16} />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="mt-8 rounded-xl border border-[#1F3529] bg-[#151D19] p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-white">Catálogo Ativo</span>
              <Badge tone="success">Ativo</Badge>
            </div>
            <p className="mt-1 text-xs text-[#94A3B8] truncate">/{activeCatalogSlug}</p>
            <Link
              to="/loja/$slug"
              params={{ slug: activeCatalogSlug }}
              target="_blank"
              className="mt-3 flex items-center justify-center gap-1.5 rounded-lg border border-[#00C875]/40 bg-[#002619] py-1.5 text-[11px] font-bold text-[#00C875] hover:bg-[#00C875]/10 transition"
            >
              <ExternalLink size={12} /> Ver Vitrine Pública
            </Link>
          </div>
        </div>

        <div className="border-t border-[#1F3529] pt-4">
          <div className="flex items-center gap-2">
            <Database size={14} className="text-[#00C875]" />
            <span className="text-[11px] font-semibold text-white">Supabase Cloud</span>
            <span className="ml-auto h-2 w-2 rounded-full bg-[#00C875] shadow-[0_0_8px_#00C875]" />
          </div>
          <p className="mt-1 text-[10px] text-[#94A3B8]">Conexão Sincronizada</p>
        </div>
      </aside>

      {/* ÁREA PRINCIPAL */}
      <div className="flex flex-1 flex-col overflow-x-hidden">
        {/* HEADER SUPERIOR */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#1F3529] bg-[#020906]/90 px-4 backdrop-blur-md md:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-lg border border-[#1F3529] p-2 text-[#94A3B8] md:hidden"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
              <span className="font-semibold text-white">Admin</span>
              <ChevronRight size={14} />
              <span className="text-[#00C875]">
                {navigation.find((n) => n.href === location.pathname)?.name || "Dashboard"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Badge tone="cyan">v2.0 Híbrido</Badge>
            <Link
              to="/loja/$slug"
              params={{ slug: activeCatalogSlug }}
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[#00C875]/40 bg-[#002619] px-3.5 py-1.5 text-xs font-bold text-[#00C875] hover:bg-[#00C875]/20 transition"
            >
              <ExternalLink size={13} /> Ver Loja Virtual
            </Link>
          </div>
        </header>

        {/* MENU MOBILE */}
        {mobileMenuOpen && (
          <div className="border-b border-[#1F3529] bg-[#002619] p-4 md:hidden">
            <nav className="space-y-1">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-semibold text-white hover:bg-[#151D19]"
                >
                  <item.icon size={16} /> {item.name}
                </Link>
              ))}
            </nav>
          </div>
        )}

        {/* CONTEÚDO DA PÁGINA */}
        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
