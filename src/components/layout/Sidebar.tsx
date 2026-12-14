import { motion } from "framer-motion";
import { ChevronLeft, Flame } from "lucide-react";
import { NAV_ITEMS } from "@/lib/nav";
import { useTheme } from "@/store/ThemeContext";
import { useStore } from "@/store/StoreContext";
import { activeStreak } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface SidebarProps {
  current: string;
  onNavigate: (id: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

/**
 * Quiet editorial rail: same page tone as the canvas, one hairline divider,
 * serif wordmark, and neutral ink navigation. The active item is a soft tone
 * pill with a shared-layout slide; labels use the interface sans.
 */
export function Sidebar({
  current,
  onNavigate,
  collapsed,
  onToggleCollapse,
}: SidebarProps) {
  const { reducedMotion } = useTheme();
  const { data } = useStore();

  return (
    <aside
      className={cn(
        "hidden lg:flex flex-col fixed left-0 top-0 bottom-0 z-30 sidebar-surface border-r sidebar-divider transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden",
        collapsed ? "w-[72px]" : "w-64",
      )}
    >
      <div className="h-16 flex items-center justify-between px-4 border-b border-border-default/60">
        <button
          onClick={collapsed ? onToggleCollapse : undefined}
          className={cn(
            "flex items-center gap-2.5 overflow-hidden text-left",
            collapsed
              ? "cursor-pointer hover:opacity-75 transition-opacity"
              : "cursor-default",
          )}
          aria-label={collapsed ? "Expand sidebar" : undefined}
        >
          <img
            src={`${import.meta.env.BASE_URL}logo.jpg`}
            alt=""
            className="w-9 h-9 rounded-[10px] object-cover shrink-0 border border-border-default"
          />
          {!collapsed && (
            <motion.span
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              className="font-brand text-2xl text-fg whitespace-nowrap"
            >
              Studia
            </motion.span>
          )}
        </button>
        {!collapsed && (
          <button
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            className="w-8 h-8 rounded-[10px] text-fg-muted hover:text-fg hover:bg-bg-muted transition-colors shrink-0 flex items-center justify-center"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      <nav
        className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto scrollbar-hide"
        aria-label="Main navigation"
      >
        {NAV_ITEMS.map((item) => {
          const active = current === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group relative w-full flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-sm font-title font-medium transition-colors duration-150",
                active
                  ? "text-fg"
                  : "text-fg-muted hover:text-fg hover:bg-bg-muted/60",
              )}
            >
              {active && (
                <motion.span
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-[10px] bg-bg-surface border border-border-default"
                  transition={{ type: "spring", stiffness: 400, damping: 35 }}
                  aria-hidden
                />
              )}
              <item.icon
                className={cn(
                  "w-[18px] h-[18px] shrink-0 relative transition-colors",
                  item.iconColor,
                  active ? "opacity-100" : "opacity-70 group-hover:opacity-100",
                )}
              />
              {!collapsed && (
                <span className="relative whitespace-nowrap">{item.label}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-border-default/60">
        <div
          className={cn(
            "flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] border border-border-default bg-bg-elevated",
            collapsed ? "justify-center" : "",
          )}
        >
          <Flame className="w-[18px] h-[18px] text-warning shrink-0" />
          {!collapsed && (
            <div className="overflow-hidden min-w-0">
              <p className="text-xs text-fg-muted truncate">Current streak</p>
              <p className="text-sm font-medium text-fg tabular-nums">
                {activeStreak(data.streak)} days
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
