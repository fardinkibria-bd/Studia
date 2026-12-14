import { motion, useInView, type Variants } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { useTheme } from "@/store/ThemeContext";

/**
 * Motion primitives adapted from the portfolio's animation system:
 * one calm, choreographed entrance per section, smooth ease-out
 * [0.16, 1, 0.3, 1], 400ms reveals and 100ms stagger between children.
 * All motion is disabled when the user prefers reduced motion.
 */
export const easeOut = [0.16, 1, 0.3, 1] as const;

export const durations = {
  fast: 0.15,
  normal: 0.25,
  reveal: 0.4,
  slow: 0.6,
} as const;

export const spring = { type: "spring", stiffness: 400, damping: 25 } as const;

export const fadeInUp: Variants = {
  initial: { opacity: 0, y: 16 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: durations.reveal, ease: easeOut },
  },
};

export const fadeIn: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: durations.normal, ease: easeOut },
  },
};

export const scaleIn: Variants = {
  initial: { opacity: 0, scale: 0.97 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { duration: durations.reveal, ease: easeOut },
  },
};

export const staggerContainer: Variants = {
  initial: {},
  animate: {
    transition: { staggerChildren: 0.1 },
  },
};

interface ScrollRevealProps {
  children: ReactNode;
  variant?: Variants;
  delay?: number;
  className?: string;
  once?: boolean;
}

/**
 * Animates children once they enter the viewport (15% margin).
 * Respects the reduced-motion preference.
 */
export function ScrollReveal({
  children,
  variant = fadeInUp,
  delay = 0,
  className,
  once = true,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { reducedMotion } = useTheme();
  const inView = useInView(ref, { once, margin: "-15% 0px" });

  return (
    <motion.div
      ref={ref}
      initial="initial"
      animate={inView ? "animate" : "initial"}
      variants={variant}
      transition={reducedMotion ? { duration: 0 } : { delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
