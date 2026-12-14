import { motion } from "framer-motion";
import { Sun, Moon, ChevronLeft, Flame } from "lucide-react";
import { useTheme } from "@/store/ThemeContext";
import { useStore } from "@/store/StoreContext";
import { NAV_ITEMS } from "@/lib/nav";
import { activeStreak, cn } from "@/lib/utils";

interface TopBarProps {
  current: string;
  onOpenMobileNav: () => void;
  onBack?: () => void;
}

/**
 * Sticky header on the page tone with a single hairline. On desktop it shows
 * the current page title (serif, with its icon); on mobile it shows the brand
 * and the menu button. The streak sits in a quiet bordered pill.
 */
export function TopBar({ current, onOpenMobileNav, onBack }: TopBarProps) {
  const { theme, toggle, reducedMotion } = useTheme();
  const { data } = useStore();
  const navItem = NAV_ITEMS.find((n) => n.id === current);

  return (
    <header className="h-16 sticky top-0 z-20 bg-bg-base/85 dark:bg-bg-base/85 backdrop-blur-xl border-b border-border-default flex items-center justify-between px-4 lg:px-6">
      <div className="flex items-center gap-3 min-w-0">
        {onBack ? (
          <button
            onClick={onBack}
            className="lg:hidden text-fg-muted hover:text-fg transition-colors"
            aria-label="Back"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        ) : (
          <button
            onClick={onOpenMobileNav}
            className="lg:hidden flex items-center gap-2 text-fg hover:opacity-80 transition-opacity cursor-pointer min-w-0"
            aria-label="Open menu"
          >
            <img
              src={`${import.meta.env.BASE_URL}logo.jpg`}
              alt=""
              className="w-8 h-8 rounded-[9px] object-cover shrink-0 border border-border-default"
            />
            <span className="font-brand text-xl text-fg truncate">Studia</span>
          </button>
        )}

        <div className="hidden lg:flex items-center gap-2.5 min-w-0">
          {navItem && (
            <navItem.icon
              className={cn("w-[18px] h-[18px] shrink-0", navItem.iconColor)}
            />
          )}
          <h1 className="font-display font-medium tracking-tight text-fg text-lg truncate">
            {navItem?.label ?? "Studia"}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div
          className="flex items-center gap-1.5 px-2.5 h-9 rounded-[10px] border border-border-default bg-bg-elevated"
          title="Current study streak"
        >
          <Flame className="w-4 h-4 text-warning shrink-0" />
          <span className="text-fg text-sm font-medium tabular-nums">
            {activeStreak(data.streak)}
          </span>
        </div>

        {/* <button
          onClick={toggle}
          className="w-9 h-9 rounded-[10px] flex items-center justify-center text-fg-muted hover:text-fg hover:bg-bg-muted transition-colors"
          aria-label={theme === "dark" ? "Use light theme" : "Use dark theme"}
        >
          <motion.span
            key={theme}
            initial={reducedMotion ? false : { rotate: -90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            transition={{ duration: reducedMotion ? 0 : 0.2 }}
            className="inline-flex"
          >
            {theme === "dark" ? (
              <Sun className="w-[18px] h-[18px]" />
            ) : (
              <Moon className="w-[18px] h-[18px]" />
            )}
          </motion.span>
        </button> */}
      </div>
    </header>
  );
}
