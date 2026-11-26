import type { ButtonHTMLAttributes } from "react";

type ButtonVariant =
  | "primary"
  | "secondary"
  | "cyan"
  | "gold"
  | "danger"
  | "outline"
  | "ghost";

type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variantMap: Record<ButtonVariant, string> = {
  primary:
    "bg-[#00C875] text-[#020906] font-bold hover:brightness-110 shadow-glow disabled:opacity-50",
  secondary:
    "bg-[#002619] border border-[#1F3529] text-white hover:border-[#00C875] hover:bg-[#003825]",
  cyan:
    "bg-[#00B8C8] text-[#020906] font-bold hover:brightness-110 shadow-glow-cyan",
  gold:
    "bg-[#D69A00] text-[#020906] font-bold hover:brightness-110 shadow-glow-gold",
  danger:
    "bg-[#C91F45] text-white font-bold hover:brightness-110 shadow-glow-red",
  outline:
    "border border-[#1F3529] bg-transparent text-white hover:bg-[#151D19] hover:border-[#00C875]",
  ghost:
    "bg-transparent text-[#94A3B8] hover:text-white hover:bg-[#151D19]",
};

const sizeMap: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs rounded-lg gap-1.5",
  md: "h-10 px-4 text-xs font-semibold rounded-xl gap-2",
  lg: "h-12 px-6 text-sm font-bold rounded-xl gap-2.5",
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  disabled,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      disabled={disabled}
      className={`inline-flex items-center justify-center transition-all duration-200 cursor-pointer disabled:cursor-not-allowed ${variantMap[variant]} ${sizeMap[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
