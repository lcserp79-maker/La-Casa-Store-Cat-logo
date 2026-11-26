import logo from "@/assets/logo.png";
import { brand } from "@/config/brand";

export function Logo({ size = 40, showText = true }: { size?: number; showText?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <img src={logo} alt={brand.name} width={size} height={size} className="rounded-xl" />
      {showText && (
        <div className="leading-tight">
          <p className="font-display text-sm font-semibold">{brand.name}</p>
          <p className="text-xs text-muted-foreground">Catálogo Digital</p>
        </div>
      )}
    </div>
  );
}
