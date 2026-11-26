import type { HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  toneBorder?: "default" | "green" | "cyan" | "gold" | "red";
  glow?: boolean;
}

const borderTones = {
  default: "border-[#1F3529]",
  green: "border-[#00C875]/40",
  cyan: "border-[#00B8C8]/40",
  gold: "border-[#D69A00]/40",
  red: "border-[#C91F45]/40",
};

export function Card({
  toneBorder = "default",
  glow = false,
  className = "",
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={`rounded-2xl border bg-[#151D19] p-5 text-white shadow-card transition-all duration-200 ${
        borderTones[toneBorder]
      } ${glow ? "shadow-glow" : ""} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
