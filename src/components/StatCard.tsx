import type { ReactNode } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { Card } from "./Card";

interface StatCardProps {
  title: string;
  value: string | number;
  subtext?: string;
  icon: ReactNode;
  trend?: {
    value: string;
    isUp: boolean;
  };
  tone?: "green" | "cyan" | "gold" | "red";
}

const toneStyles = {
  green: {
    border: "green" as const,
    bgIcon: "bg-[#00C875]/10 text-[#00C875] border-[#00C875]/30",
    textVal: "text-white",
  },
  cyan: {
    border: "cyan" as const,
    bgIcon: "bg-[#00B8C8]/10 text-[#00B8C8] border-[#00B8C8]/30",
    textVal: "text-white",
  },
  gold: {
    border: "gold" as const,
    bgIcon: "bg-[#D69A00]/10 text-[#D69A00] border-[#D69A00]/30",
    textVal: "text-white",
  },
  red: {
    border: "red" as const,
    bgIcon: "bg-[#C91F45]/10 text-[#C91F45] border-[#C91F45]/30",
    textVal: "text-white",
  },
};

export function StatCard({
  title,
  value,
  subtext,
  icon,
  trend,
  tone = "green",
}: StatCardProps) {
  const currentTone = toneStyles[tone];

  return (
    <Card
      toneBorder={currentTone.border}
      className="relative overflow-hidden group hover:border-[#00C875]/60 transition-colors"
    >
      <div className="flex items-start justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
          {title}
        </span>
        <div
          className={`grid h-10 w-10 place-items-center rounded-xl border ${currentTone.bgIcon} transition-transform duration-200 group-hover:scale-105`}
        >
          {icon}
        </div>
      </div>

      <div className="mt-3">
        <h3 className={`font-display text-2xl font-black ${currentTone.textVal}`}>
          {value}
        </h3>
        {subtext && <p className="mt-1 text-[11px] text-[#94A3B8]">{subtext}</p>}
      </div>

      {trend && (
        <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold">
          {trend.isUp ? (
            <span className="flex items-center gap-0.5 text-[#00C875]">
              <TrendingUp size={14} /> {trend.value}
            </span>
          ) : (
            <span className="flex items-center gap-0.5 text-[#C91F45]">
              <TrendingDown size={14} /> {trend.value}
            </span>
          )}
          <span className="text-[11px] text-[#94A3B8]">vs. período anterior</span>
        </div>
      )}
    </Card>
  );
}
