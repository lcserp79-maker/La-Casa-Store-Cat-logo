import type { HTMLAttributes } from "react";

type BadgeTone = "neutral" | "success" | "cyan" | "gold" | "danger" | "secondary";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const toneMap: Record<BadgeTone, string> = {
  neutral: "border-[#1F3529] bg-[#151D19] text-[#94A3B8]",
  success: "border-[#00C875]/40 bg-[#00C875]/10 text-[#00C875]",
  cyan: "border-[#00B8C8]/40 bg-[#00B8C8]/10 text-[#00B8C8]",
  gold: "border-[#D69A00]/40 bg-[#D69A00]/10 text-[#D69A00]",
  danger: "border-[#C91F45]/40 bg-[#C91F45]/10 text-[#C91F45]",
  secondary: "border-[#1F3529] bg-[#002619] text-white",
};

export function Badge({ tone = "neutral", className = "", children, ...rest }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase ${toneMap[tone]} ${className}`}
      {...rest}
    >
      {children}
    </span>
  );
}
