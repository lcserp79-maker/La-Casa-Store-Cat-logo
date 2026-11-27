import { Link } from "@tanstack/react-router";
import { ArrowLeft, Lock } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCatalog } from "../CatalogProvider";

export function PinGate() {
  const { unlockAdmin } = useCatalog();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (checking) return;
    setChecking(true);
    const result = await unlockAdmin(pin);
    setChecking(false);
    if (!result.ok) {
      setError(result.message);
      setPin("");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#020906] px-4">
      <form
        onSubmit={submit}
        className="w-full max-w-sm rounded-2xl border border-[#1F3529] bg-[#002619] p-6 shadow-card sm:p-8"
      >
        <div className="flex size-12 items-center justify-center rounded-xl bg-[#00C875]/15 text-[#00C875]">
          <Lock className="size-6" aria-hidden />
        </div>
        <h1 className="mt-4 text-xl font-extrabold tracking-tight text-white font-sora">
          Painel do Lojista
        </h1>
        <p className="mt-1 text-sm text-[#94A3B8]">
          Digite o PIN de segurança para gerenciar produtos e configurações.
        </p>

        <div className="mt-6 space-y-2">
          <Label htmlFor="admin-pin" className="text-white text-xs">PIN de acesso</Label>
          <Input
            id="admin-pin"
            type="password"
            inputMode="numeric"
            autoComplete="off"
            autoFocus
            maxLength={8}
            value={pin}
            onChange={(e) => {
              setPin(e.target.value.replace(/\D/g, ""));
              setError("");
            }}
            placeholder="PIN (Padrão: 1234)"
            className="h-11 rounded-xl border-[#1F3529] bg-[#020906] text-center text-lg tracking-widest text-white focus:border-[#00C875]"
          />
          {error && <p className="text-xs font-semibold text-[#EF4444]">{error}</p>}
        </div>

        <div className="mt-6 flex flex-col gap-2">
          <Button
            type="submit"
            disabled={checking || pin.length < 4}
            className="h-11 rounded-xl bg-[#00C875] font-bold text-[#020906] hover:bg-[#00C875]/90 shadow-glow disabled:opacity-50"
          >
            {checking ? "Verificando..." : "Entrar no Painel"}
          </Button>

          <Link to="/">
            <Button
              type="button"
              variant="ghost"
              className="w-full text-xs text-[#94A3B8] hover:text-white"
            >
              <ArrowLeft className="mr-1.5 size-3.5" /> Voltar ao Catálogo
            </Button>
          </Link>
        </div>
      </form>
    </main>
  );
}
