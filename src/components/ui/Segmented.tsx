import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useTheme } from "@/store/ThemeContext";
import { cn } from "@/lib/utils";

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
}

interface SegmentedProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  className?: string;
  /** Stretch the track so each option takes an equal share of the width. */
  fullWidth?: boolean;
}

/**
 * Segmented control (tool tabs, chart ranges, calendar views).
 *
 * The active pill slides between the options with a soft spring — the third
 * recurring motion in the reference language, alongside the color-slide
 * buttons and the staggered card entrances. Falls back to an instant change
 * when the user prefers reduced motion.
 */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className,
  fullWidth = false,
}: SegmentedProps<T>) {
  const { reducedMotion } = useTheme();

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn("segmented items-center", fullWidth && "flex w-full", className)}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            className={cn(
              "segmented-item relative",
              fullWidth && "flex-1 justify-center",
              active && "text-fg",
            )}
          >
            {active && (
              <motion.span
                layoutId={ariaLabel ? `segmented-${ariaLabel}` : "segmented"}
                className="absolute inset-0 rounded-md bg-bg-elevated dark:bg-white/10"
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 400, damping: 32 }
                }
                aria-hidden
              />
            )}
            <span className="relative z-[1] inline-flex items-center gap-1.5">
              {option.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
