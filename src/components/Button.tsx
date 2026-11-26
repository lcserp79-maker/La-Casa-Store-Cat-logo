import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "outline" | "ghost" };

export function Button({ variant = "primary", className, ...props }: Props) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50",
        variant === "primary" && "bg-primary text-primary-foreground hover:brightness-110 shadow-glow",
        variant === "outline" && "border bg-card hover:bg-accent",
        variant === "ghost" && "hover:bg-accent",
        className,
      )}
      {...props}
    />
  );
}
