import {
  forwardRef,
  type ButtonHTMLAttributes,
  type ComponentProps,
} from "react";
import { motion } from "framer-motion";
import { useTheme } from "@/store/ThemeContext";
import { cn } from "@/lib/utils";
import { easeOut } from "@/lib/motion";

type Variant =
  | "primary"
  | "secondary"
  | "ghost"
  | "danger"
  | "outline"
  | "success";
type Size = "sm" | "md" | "lg" | "icon";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

/**
 * Shared button language, carried over from the reference footer:
 *
 * - Primary: dark ink surface with a light tone that rises from the bottom edge
 *   on hover (the "color-slide"), plus the soft lift shadow.
 * - Secondary: light paper surface, hairline border; a dark tone slides in.
 * - Success: solid ink surface that dims its tone on hover (one-off guidance
 *   buttons that shouldn't compete with a primary action on the same screen).
 *
 * Class names passed in are merged last, so callers can safely replace the
 * surface tones (e.g. ghost-on-your-card backgrounds) without fighting the
 * variant's background.
 */
const variantClasses: Record<Variant, string> = {
  primary:
    "btn-split bg-black text-white border border-transparent shadow-btn hover:bg-black [--btn-fill:var(--btn-fill-light)] [--btn-split-text:var(--color-ink)] [--btn-split-text-dark:var(--color-page)] dark:bg-fg dark:text-bg-base",
  secondary:
    "btn-split bg-bg-elevated text-fg border border-border-default hover:bg-bg-elevated [--btn-fill:var(--btn-fill-dark)] [--btn-split-text:var(--color-on-dark)] [--btn-split-text-dark:var(--color-ink)] dark:bg-bg-surface",
  ghost: "text-fg-muted hover:text-fg hover:bg-bg-muted",
  danger:
    "bg-danger text-white hover:bg-danger/90 dark:bg-danger dark:text-bg-base",
  outline:
    "btn-split border border-border-default text-fg bg-transparent hover:bg-transparent hover:border-border-strong [--btn-fill:var(--btn-fill-dark)] [--btn-split-text:var(--color-on-dark)] [--btn-split-text-dark:var(--color-ink)]",
  success:
    "bg-brand-800 text-white border border-transparent shadow-soft hover:bg-brand-700 dark:bg-fg dark:text-bg-base dark:hover:bg-fg/90",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm rounded-lg gap-1.5",
  md: "h-11 px-5 text-sm rounded-[10px] gap-2",
  lg: "h-12 px-6 text-base rounded-[10px] gap-2",
  icon: "h-10 w-10 rounded-[10px] justify-center",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { variant = "primary", size = "md", className, children, ...props },
    ref,
  ) => {
    const { reducedMotion } = useTheme();

    return (
      <motion.button
        ref={ref}
        whileHover={reducedMotion ? undefined : { y: -1 }}
        whileTap={reducedMotion ? undefined : { y: 1 }}
        transition={{ duration: 0.15, ease: easeOut }}
        className={cn(
          "inline-flex items-center justify-center font-medium text-sm select-none transition-[color,border-color,background-color] duration-150 disabled:opacity-50 disabled:pointer-events-none",
          variantClasses[variant],
          sizes[size],
          className,
        )}
        {...(props as ComponentProps<typeof motion.button>)}
      >
        <span className="relative z-[1] inline-flex items-center justify-center gap-[inherit]">
          {children}
        </span>
      </motion.button>
    );
  },
);
Button.displayName = "Button";
