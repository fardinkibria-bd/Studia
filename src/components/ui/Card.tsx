import { forwardRef, type HTMLAttributes, type ComponentProps } from "react";
import { motion } from "framer-motion";
import { useTheme } from "@/store/ThemeContext";
import { easeOut } from "@/lib/motion";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  delay?: number;
}

/**
 * Flat panel surface: pale panel tone, hairline border, 24px radius, no
 * shadow. Hover only darkens the border — cards never lift or scale.
 */
export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className = "", hover = false, delay = 0, children, ...props }, ref) => {
    const { reducedMotion } = useTheme();

    return (
      <motion.div
        ref={ref}
        initial={reducedMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay, ease: easeOut }}
        className={`card-base ${hover ? "cursor-default" : ""} ${className}`}
        {...(props as ComponentProps<typeof motion.div>)}
      >
        {children}
      </motion.div>
    );
  },
);
Card.displayName = "Card";

export function CardHeader({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`px-6 pt-5 pb-4 border-b border-border-default ${className}`}
    >
      {children}
    </div>
  );
}

export function CardTitle({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <h3 className={`font-display text-lg font-medium text-fg ${className}`}>
      {children}
    </h3>
  );
}

export function CardContent({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={`p-5 ${className}`}>{children}</div>;
}

/**
 * Page header used by every screen: an eyebrow-free serif title with a muted
 * one-line description, and an optional actions slot on the right. Keeps the
 * vertical rhythm and left alignment identical across pages.
 */
export function PageHeader({
  title,
  description,
  actions,
  className = "",
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 ${className}`}
    >
      <div className="min-w-0">
        <h2 className="font-display text-2xl lg:text-3xl font-medium tracking-tight text-fg">
          {title}
        </h2>
        {description && (
          <p className="text-fg-muted text-sm mt-1.5 leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

/**
 * Card section header: serif label on the left, an optional quiet action on
 * the right, separated by a hairline. Replaces the per-page hand-rolled
 * header rows so the type scale and spacing stay consistent.
 */
export function CardHeaderRow({
  icon,
  title,
  action,
  className = "",
}: {
  icon?: React.ReactNode;
  title: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`px-5 py-4 border-b border-border-default flex items-center justify-between gap-3 ${className}`}
    >
      <div className="flex items-center gap-2 min-w-0">
        {icon}
        <h3 className="font-display text-base font-medium text-fg truncate">
          {title}
        </h3>
      </div>
      {action}
    </div>
  );
}
