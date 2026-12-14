import type {
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

/**
 * Form fields follow the reference's input spec: white surface, hairline
 * border, 10px radius, 48px height, and a steady ink focus ring. Radius and
 * height are trimmed with responsive utilities so existing callers that pass
 * their own size classes still win.
 */
const fieldBase =
  "w-full rounded-[10px] border border-border-default bg-bg-elevated text-sm text-fg outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-fg-subtle hover:border-border-strong focus:border-fg focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:bg-bg-surface";

const labelBase = "mb-1.5 block text-xs font-medium text-fg-muted";

export function Input({ label, error, className = "", ...props }: InputProps) {
  return (
    <label className="block">
      {label && <span className={labelBase}>{label}</span>}

      <input
        {...props}
        className={cn(
          fieldBase,
          "h-12 px-3.5",
          error && "border-danger",
          className,
        )}
      />

      {error && <span className="mt-1 block text-xs text-danger">{error}</span>}
    </label>
  );
}

export function Select({
  label,
  className = "",
  children,
  ...props
}: SelectProps) {
  return (
    <label className="block">
      {label && <span className={labelBase}>{label}</span>}

      <select {...props} className={cn(fieldBase, "h-12 px-3", className)}>
        {children}
      </select>
    </label>
  );
}

export function Textarea({
  label,
  error,
  className = "",
  ...props
}: TextareaProps) {
  return (
    <label className="block">
      {label && <span className={labelBase}>{label}</span>}

      <textarea
        {...props}
        className={cn(
          fieldBase,
          "min-h-28 px-3.5 py-3 leading-relaxed",
          error && "border-danger",
          className,
        )}
      />

      {error && <span className="mt-1 block text-xs text-danger">{error}</span>}
    </label>
  );
}
