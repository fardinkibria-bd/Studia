import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { NAV_ITEMS } from "@/lib/nav";
import { useTheme } from "@/store/ThemeContext";
import { useStore } from "@/store/StoreContext";
import { activeStreak, cn } from "@/lib/utils";

interface MobileNavProps {
  open: boolean;
  onClose: () => void;
  onOpen: () => void;
  current: string;
  onNavigate: (id: string) => void;
}

const BOTTOM_ITEMS = ["dashboard", "schedule", "homework", "exams", "calendar"];

/**
 * Mobile chrome: a slide-in drawer with the full navigation and a bottom tab
 * bar for the primary destinations. Both share the monochrome tone system —
 * active state is ink on a soft panel, never a colored glow.
 */
export function MobileNav({
  open,
  onClose,
  onOpen,
  current,
  onNavigate,
}: MobileNavProps) {
  const { reducedMotion } = useTheme();
  const { data } = useStore();
  const main = NAV_ITEMS.filter((n) => BOTTOM_ITEMS.includes(n.id));

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.2 }}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { x: "-100%" }}
            animate={{ x: 0, opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { x: "-100%" }}
            transition={{ type: "spring", stiffness: 400, damping: 35 }}
            className="fixed left-0 top-0 bottom-0 z-50 w-72 bg-bg-base border-r border-border-default flex flex-col lg:hidden"
          >
            <div className="h-16 flex items-center justify-between px-4 border-b border-border-default">
              <div className="flex items-center gap-2.5">
                <img
                  src={`${import.meta.env.BASE_URL}logo.jpg`}
                  alt=""
                  className="w-8 h-8 rounded-[9px] object-cover border border-border-default"
                />
                <span className="font-brand text-2xl text-fg">Studia</span>
              </div>
              <button
                onClick={onClose}
                aria-label="Close menu"
                className="w-9 h-9 rounded-[10px] text-fg-muted hover:text-fg hover:bg-bg-muted transition-colors flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const active = current === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onNavigate(item.id);
                      onClose();
                    }}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative w-full flex items-center gap-3 px-3 py-2.5 rounded-[10px] font-title text-sm font-medium transition-colors",
                      active
                        ? "bg-bg-surface border border-border-default text-fg"
                        : "text-fg-muted hover:text-fg hover:bg-bg-muted/60",
                    )}
                  >
                    <item.icon
                      className={cn(
                        "w-[18px] h-[18px] shrink-0",
                        item.iconColor,
                        active ? "opacity-100" : "opacity-70",
                      )}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="p-3 border-t border-border-default">
              <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] border border-border-default bg-bg-elevated">
                <span className="text-fg text-lg leading-none">🔥</span>
                <div>
                  <p className="text-xs text-fg-muted">Current streak</p>
                  <p className="text-sm font-medium text-fg tabular-nums">
                    {activeStreak(data.streak)} days
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom nav — mobile only */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 glass-strong border-t border-border-default flex items-center justify-around px-2 h-16 lg:hidden">
        {main.map((item) => {
          const active = current === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-[10px] font-title transition-colors min-w-[44px] min-h-[44px] justify-center",
                active ? "text-fg" : "text-fg-subtle hover:text-fg",
              )}
            >
              {active && (
                <motion.span
                  layoutId="mobile-tab-active"
                  className="absolute inset-0 rounded-[10px] bg-bg-muted"
                  transition={{ type: "spring", stiffness: 400, damping: 35 }}
                  aria-hidden
                />
              )}
              <item.icon
                className={cn(
                  "w-[18px] h-[18px] shrink-0 relative transition-colors",
                  item.iconColor,
                  active ? "opacity-100" : "opacity-70",
                )}
              />
              <span className="text-[10px] font-medium relative">
                {item.label}
              </span>
            </button>
          );
        })}
        <button
          onClick={onOpen}
          className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-[10px] text-fg-subtle hover:text-fg min-w-[44px] min-h-[44px] justify-center transition-colors"
          aria-label="More destinations"
        >
          <div className="flex gap-0.5">
            <div className="w-1 h-1 rounded-full bg-current" />
            <div className="w-1 h-1 rounded-full bg-current" />
            <div className="w-1 h-1 rounded-full bg-current" />
          </div>
          <span className="text-[10px] font-medium">More</span>
        </button>
      </nav>
    </>
  );
}
