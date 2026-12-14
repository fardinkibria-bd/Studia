import { motion } from "framer-motion";
import { useTheme } from "@/store/ThemeContext";
import { easeOut } from "@/lib/motion";

interface ProgressProps {
  value: number;
  max?: number;
  className?: string;
  color?: string;
  size?: "sm" | "md" | "lg";
}

/** Thin neutral track: ink fill on a soft rail. No gradients. */
export function Progress({
  value,
  max = 100,
  className = "",
  color,
  size = "md",
}: ProgressProps) {
  const { reducedMotion } = useTheme();
  const pct = Math.min(Math.max((value / max) * 100, 0), 100);
  const heights = { sm: "h-1.5", md: "h-2", lg: "h-3" };
  return (
    <div
      className={`w-full bg-border-default rounded-full overflow-hidden ${heights[size]} ${className}`}
    >
      <motion.div
        className={`h-full rounded-full ${color ?? "bg-ink"}`}
        initial={reducedMotion ? false : { width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.6, ease: easeOut }}
      />
    </div>
  );
}

interface CircularProgressProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
  color?: string;
  label?: string;
  labelClassName?: string;
}

export function CircularProgress({
  value,
  size = 120,
  strokeWidth = 8,
  className = "",
  color = "rgb(var(--fg-default))",
  label,
  labelClassName = "text-2xl font-medium font-display",
}: CircularProgressProps) {
  const { reducedMotion } = useTheme();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset =
    circumference - (Math.min(Math.max(value, 0), 100) / 100) * circumference;

  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-border-default"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          stroke={color}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={reducedMotion ? false : { strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.8, ease: easeOut }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {label ? (
          <span className={`${labelClassName} text-fg tabular-nums`}>
            {label}
          </span>
        ) : (
          <span className="text-2xl font-medium font-display text-fg tabular-nums">
            {Math.round(value)}%
          </span>
        )}
      </div>
    </div>
  );
}
