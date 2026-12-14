import type { HTMLAttributes, ReactNode } from "react";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "info";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  children: ReactNode;
}

/**
 * Pill chips: sentence case, 999px radius, calm 8% tint + hairline border on
 * the paper surface. Kept low-saturation so status stays legible in both
 * themes without competing with the ink/serif type hierarchy.
 */
const variants: Record<BadgeVariant, string> = {
  default: "bg-bg-elevated text-fg-muted border-border-default",
  success: "bg-success/8 text-success border-success/20",
  warning: "bg-warning/8 text-warning border-warning/20",
  danger: "bg-danger/8 text-danger border-danger/20",
  info: "bg-info/8 text-info border-info/20",
};

export function Badge({
  variant = "default",
  className = "",
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      {...props}
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium leading-5 first-letter:uppercase transition-colors duration-150 ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
