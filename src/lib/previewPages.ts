import { lazy, type ComponentType, type LazyExoticComponent } from "react";

/** Props every application page accepts from the shell. */
type PageComponent = ComponentType<{ onNavigate?: (page: string) => void }>;

export interface PreviewPageConfig {
  /** Stable, unique id used by the layout + animation. */
  id: string;
  /** Window title shown in the mini browser chrome. */
  title: string;
  /**
   * Where the preview opens when a visitor clicks the window. Preview windows
   * render the real page component in place (see MiniAppPreview), so this is
   * the canonical address the miniature stands for.
   */
  route: string;
  /** The actual application page component — this is what renders inside. */
  component: LazyExoticComponent<PageComponent>;
}

/**
 * ── ADD REAL PAGES HERE ─────────────────────────────────────────────────────
 *
 * Each entry mounts the SAME component the app routes to, scaled down inside a
 * miniature viewport. `route` follows the app's hash router: "#<page-id>", e.g.
 * "#dashboard". The app's router only accepts ids listed in PAGE_IDS
 * (src/App.tsx), so a new page needs an entry there too.
 *
 * The previews are read-only: they render against src/lib/previewData.ts
 * through StoreProvider's dataOverride, never the user's stored planner.
 */
export const PREVIEW_PAGES: PreviewPageConfig[] = [
  {
    id: "preview-01",
    title: "Dashboard",
    route: "#dashboard",
    component: lazy(() => import("@/pages/Dashboard")),
  },
  {
    id: "preview-02",
    title: "To-do",
    route: "#todo",
    component: lazy(() => import("@/pages/Todo")),
  },
  {
    id: "preview-03",
    title: "Calendar",
    route: "#calendar",
    component: lazy(() => import("@/pages/Calendar")),
  },
  {
    id: "preview-04",
    title: "Focus",
    route: "#focus",
    component: lazy(() => import("@/pages/Focus")),
  },
  {
    id: "preview-05",
    title: "Analytics",
    route: "#analytics",
    component: lazy(() => import("@/pages/Analytics")),
  },
];

/**
 * Virtual viewport each preview is rendered at before scaling. Chosen so the
 * live pages lay out exactly as they do on a laptop with the sidebar open
 * (≥1024px ⇒ lg: breakpoints apply), keeping the miniature faithful.
 */
export const PREVIEW_VIEWPORT = { width: 1024, height: 660 };
