import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/Card";

/** Semantic icon tone — restores each stat's original accent color. */
export type StatTone = "brand" | "warning" | "info" | "success" | "danger";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  /** Stagger delay in seconds. */
  delay?: number;
  /** Icon/accent color. */
  tone?: StatTone;
}

const toneClasses: Record<StatTone, { icon: string; tile: string }> = {
  brand: { icon: "text-brand-500", tile: "bg-brand-500/10 border-transparent" },
  warning: { icon: "text-warning", tile: "bg-warning/10 border-transparent" },
  info: { icon: "text-info", tile: "bg-info/10 border-transparent" },
  success: { icon: "text-success", tile: "bg-success/10 border-transparent" },
  danger: { icon: "text-danger", tile: "bg-danger/10 border-transparent" },
};

/**
 * Compact stat tile for the grid above each page's content: label in small
 * muted sans, value in large serif ink, icon in a tinted tile. Each tone maps
 * to the semantic status hue so summary rows stay colorful and scannable.
 */
export function StatCard({
  label,
  value,
  icon: Icon,
  delay = 0,
  tone = "brand",
}: StatCardProps) {
  const t = toneClasses[tone];
  return (
    <Card delay={delay} hover>
      <div className="p-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-fg-muted truncate">{label}</p>
          <p className="font-display text-xl lg:text-2xl font-medium text-fg leading-tight mt-1 tabular-nums">
            {value}
          </p>
        </div>
        <div
          className={`w-9 h-9 shrink-0 rounded-[10px] border flex items-center justify-center ${t.tile}`}
        >
          <Icon className={`w-[18px] h-[18px] ${t.icon}`} />
        </div>
      </div>
    </Card>
  );
}
