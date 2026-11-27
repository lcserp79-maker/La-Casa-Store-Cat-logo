import { useEffect, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/contexts/AuthContext";
import { Sparkles } from "lucide-react";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !user) {
      navigate({
        to: "/login" as any,
      });
    }
  }, [user, isLoading, navigate]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#020906] text-white">
        <div className="grid h-16 w-16 place-items-center rounded-2xl border border-[#00C875]/40 bg-[#002619] text-[#00C875] shadow-glow animate-pulse">
          <Sparkles size={32} />
        </div>
        <p className="mt-4 font-display text-sm font-semibold tracking-wide text-[#94A3B8]">
          Autenticando sessão La Casa Store...
        </p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
}
