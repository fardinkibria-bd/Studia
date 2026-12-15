import {
  Suspense,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Lock, X } from "lucide-react";
import { StoreProvider } from "@/store/StoreContext";
import { useTheme } from "@/store/ThemeContext";
import { ToastProvider } from "@/store/ToastContext";
import { AlarmProvider } from "@/store/AlarmContext";
import { SoundProvider } from "@/store/SoundContext";
import { FocusTimerProvider } from "@/store/FocusTimerContext";
import { PreviewModeProvider } from "@/store/PreviewModeContext";
import { NAV_ITEMS } from "@/lib/nav";
import { PREVIEW_DATA } from "@/lib/previewData";
import {
  PREVIEW_PAGES,
  PREVIEW_VIEWPORT,
  type PreviewPageConfig,
} from "@/lib/previewPages";
import { cn } from "@/lib/utils";

/**
 * Miniature live previews of the real application pages.
 *
 * Each window mounts the SAME lazy component the app's router uses, at a
 * virtual 1024×660 viewport, then CSS-scales it down to the window size. The
 * page is mounted through a nested StoreProvider in read-only mode
 * (`dataOverride` = the sample dataset), so it never reads or writes the
 * visitor's real planner. Every control inside the window is inert: the page
 * content is `pointer-events: none` and `aria-hidden`, and a single overlay
 * button makes the whole window open the real app instead.
 */

/* ── the real page, isolated ─────────────────────────────────────────────── */

function MiniSidebar({ title }: { title: string }) {
  return (
    <div className="w-[168px] shrink-0 border-r border-border-default bg-bg-sidebar flex flex-col">
      <div className="h-12 px-4 flex items-center gap-2 border-b border-border-default shrink-0">
        <img
          src={`${import.meta.env.BASE_URL}logo.jpg`}
          alt=""
          className="w-6 h-6 rounded-[7px] object-cover"
        />
        <span className="font-brand text-lg text-fg">Studia</span>
      </div>
      <div className="p-2.5 flex flex-col gap-1">
        {NAV_ITEMS.slice(0, 10).map((n) => (
          <div
            key={n.id}
            className={cn(
              "flex items-center gap-2.5 h-8 px-2 rounded-[8px] text-[13px]",
              n.label === title ? "nav-active" : "text-fg-muted",
            )}
          >
            <n.icon className="w-4 h-4 shrink-0" />
            <span className="truncate">{n.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function MiniTopBar({ title }: { title: string }) {
  return (
    <div className="h-12 px-5 flex items-center justify-between border-b border-border-default bg-bg-base/70 shrink-0">
      <span className="font-display text-[15px] text-fg">{title}</span>
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1 rounded-full border border-border-default px-2.5 h-6 text-[11px] text-fg-muted">
          Study streak · 12d
        </span>
        <span className="w-7 h-7 rounded-full bg-bg-muted border border-border-default" />
      </div>
    </div>
  );
}

interface LivePageProps {
  page: PreviewPageConfig;
  /** Virtual-space vertical offset (px) applied before scaling. */
  lift: number;
  onMeasure?: (height: number, contentEl: HTMLDivElement | null) => void;
}

const LivePage = memo(function LivePage({
  page,
  lift,
  onMeasure,
}: LivePageProps) {
  const Page = page.component;
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = contentRef.current;
    if (!el || !onMeasure) return;
    const report = () => onMeasure(el.scrollHeight, el);
    report();
    const ro = new ResizeObserver(report);
    ro.observe(el);
    return () => {
      ro.disconnect();
      onMeasure(0, null);
    };
  }, [onMeasure]);

  return (
    <div className="flex h-full bg-bg-base text-fg">
      <MiniSidebar title={page.title} />
      <div className="flex-1 min-w-0 flex flex-col">
        <MiniTopBar title={page.title} />
        <div className="flex-1 overflow-hidden">
          <div
            ref={contentRef}
            style={{ transform: `translateY(${-lift}px)` }}
            className="will-change-transform"
          >
            <Suspense fallback={<PreviewSkeleton />}>
              <Page />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
});

function PreviewSkeleton() {
  return (
    <div className="p-5 space-y-4">
      <div className="skeleton h-7 w-44 rounded-lg" />
      <div className="grid grid-cols-4 gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton h-20 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="skeleton h-40 col-span-2 rounded-xl" />
        <div className="skeleton h-40 rounded-xl" />
      </div>
    </div>
  );
}

/* ── the window chrome ──────────────────────────────────────────────────── */

interface LiveWindowProps {
  page: PreviewPageConfig;
  index: number;
  width: number;
  height: number;
  /** 0..1 internal page scroll progress. */
  progress: number;
  onEnter: () => void;
  actionLabel?: string;
  className?: string;
  style?: React.CSSProperties;
  active?: boolean;
  chromeHeight?: number;
  showTitle?: boolean;
  onContentMetric?: (contentEl: HTMLDivElement | null, overflow: number) => void;
}

export function LiveWindow({
  page,
  index,
  width,
  height,
  progress,
  onEnter,
  actionLabel,
  className,
  style,
  active = false,
  chromeHeight = 26,
  showTitle = false,
  onContentMetric,
}: LiveWindowProps) {
  const { reducedMotion } = useTheme();
  const [contentHeight, setContentHeight] = useState(PREVIEW_VIEWPORT.height);
  const contentElRef = useRef<HTMLDivElement | null>(null);
  const onContentMetricRef = useRef(onContentMetric);
  onContentMetricRef.current = onContentMetric;

  const onMeasure = useCallback((h: number, el: HTMLDivElement | null) => {
    contentElRef.current = el;
    if (h > 0) {
      setContentHeight(h);
      const ov = Math.max(0, h - PREVIEW_VIEWPORT.height);
      onContentMetricRef.current?.(el, ov);
    } else {
      onContentMetricRef.current?.(null, 0);
    }
  }, []);

  const viewportHeight = height - chromeHeight;
  // Virtual (unscaled) px of content beyond the visible viewport.
  const overflow = Math.max(0, contentHeight - PREVIEW_VIEWPORT.height);
  const lift = reducedMotion ? 0 : Math.round(progress * overflow);
  const scale = width / PREVIEW_VIEWPORT.width;

  return (
    <div
      className={cn(
        "relative rounded-[14px] border bg-bg-base overflow-hidden transition-[box-shadow,border-color] duration-300 group/mini",
        active
          ? "border-border-strong shadow-[0_26px_60px_-18px_rgba(17,17,20,0.34)]"
          : "border-border-default shadow-float hover:border-fg/35",
        className,
      )}
      style={{ width, height, ...style }}
    >
      <div
        className="flex items-center gap-1.5 px-2.5 border-b border-border-default bg-bg-elevated/70"
        style={{ height: chromeHeight }}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-red-500/80" />
        <span className="w-1.5 h-1.5 rounded-full bg-yellow-400/90" />
        <span className="w-1.5 h-1.5 rounded-full bg-green-500/80" />
        {showTitle ? (
          <>
            <span className="ml-1.5 text-[10px] font-semibold text-fg truncate">
              {page.title}
            </span>
            <span className="ml-auto inline-flex items-center gap-1 text-[9px] text-fg-subtle shrink-0">
              <Lock className="w-2.5 h-2.5" /> studia/{page.route}
            </span>
          </>
        ) : (
          <>
            <span className="ml-1.5 text-[10px] text-fg-subtle truncate">
              studia{page.route}
            </span>
            <span className="ml-auto inline-flex items-center gap-1 text-[9px] text-fg-subtle shrink-0">
              <Lock className="w-2.5 h-2.5" /> read-only
            </span>
          </>
        )}
      </div>

      <div
        className="relative overflow-hidden"
        style={{ height: viewportHeight }}
      >
        <div
          aria-hidden
          className="origin-top-left bg-bg-base pointer-events-none select-none"
          style={{
            width: PREVIEW_VIEWPORT.width,
            height: PREVIEW_VIEWPORT.height,
            transform: `scale(${scale})`,
          }}
        >
          <PreviewModeProvider enabled>
            <StoreProvider dataOverride={PREVIEW_DATA}>
                <AlarmProvider readOnly>
                  <SoundProvider readOnly>
                    <ToastProvider readOnly>
                      <FocusTimerProvider>
                        <LivePage
                          page={page}
                          lift={lift}
                          onMeasure={onMeasure}
                        />
                      </FocusTimerProvider>
                    </ToastProvider>
                  </SoundProvider>
                </AlarmProvider>
            </StoreProvider>
          </PreviewModeProvider>
        </div>
      </div>

      <button
        type="button"
        onClick={onEnter}
        className="absolute inset-0 z-10 cursor-pointer"
        aria-label={
          actionLabel
            ? `${actionLabel} ${page.title}`
            : `Open Studia ${page.title}`
        }
      />
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-2.5 left-2.5 z-20 inline-flex items-center gap-1 rounded-full bg-black/65 text-white text-[10px] px-2 py-0.5 backdrop-blur transition-opacity duration-200 opacity-0 group-hover/mini:opacity-100"
      >
        {String(index + 1).padStart(2, "0")} ·{" "}
        {actionLabel ?? "Open"} {page.title}
      </span>
    </div>
  );
}

/* ── lazy mount gate ────────────────────────────────────────────────────── */

function useNearViewport<T extends HTMLElement>(rootMargin = "400px") {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near, rootMargin]);
  return { ref, near };
}

/* ── Section A: single large dashboard window ───────────────────────────── */

interface DashboardShowcaseProps {
  /** 0..1 internal page scroll, tied to main scroll progress. */
  progress: number;
  onEnter?: () => void;
  eager?: boolean;
  onContentMetric?: (contentEl: HTMLDivElement | null, overflow: number) => void;
}

export function DashboardShowcase({
  progress,
  eager = false,
  onContentMetric,
}: DashboardShowcaseProps) {
  const { ref, near } = useNearViewport<HTMLDivElement>();
  const [mobile, setMobile] = useState(false);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const page = PREVIEW_PAGES[0];

  useEffect(() => {
    const query = window.matchMedia("(max-width: 639px)");
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const width = mobile ? 340 : 860;
  const height = mobile ? 330 : 520;
  const mounted = eager || near;

  return (
    <div ref={ref} className="w-full max-w-[880px] mx-auto">
      {mounted ? (
        <LiveWindow
          page={page}
          index={0}
          width={width}
          height={height}
          progress={progress}
          onEnter={() => setExpandedIndex(0)}
          actionLabel="Expand"
          onContentMetric={onContentMetric}
          active
          className="!rounded-[18px] mx-auto"
        />
      ) : (
        <div
          className="mx-auto rounded-[18px] border border-border-default bg-bg-surface"
          style={{ width, maxWidth: "100%", height }}
        />
      )}
      <ExpandedPreviewModal
        index={expandedIndex}
        onChangeIndex={setExpandedIndex}
        onClose={() => setExpandedIndex(null)}
      />
    </div>
  );
}

/* ── Section C: layered collage of every page ───────────────────────────── */

interface PreviewShowcaseProps {
  /** 0..1 internal page scroll, tied to main scroll progress. */
  progress: number;
  onEnter?: () => void;
}

/** Desktop collage geometry — five windows, center one raised and forward. */
const LAYOUT = [
  { left: 0, top: 46, width: 300, height: 210, rotate: -3, z: 2 },
  { left: 214, top: 18, width: 320, height: 226, rotate: -1.2, z: 3 },
  { left: 452, top: 0, width: 356, height: 248, rotate: 0, z: 5 },
  { left: 726, top: 18, width: 320, height: 226, rotate: 1.2, z: 3 },
  { left: 962, top: 46, width: 300, height: 210, rotate: 3, z: 2 },
];
const COLLAGE_WIDTH = 1262;

export function PreviewShowcase({ progress }: PreviewShowcaseProps) {
  const { reducedMotion } = useTheme();
  const { ref, near } = useNearViewport<HTMLDivElement>("600px");
  const [active, setActive] = useState(2);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [narrow, setNarrow] = useState(false);
  const [fit, setFit] = useState(1);
  const collageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const apply = () => setNarrow(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  // Scale the fixed-width collage to the available column so tablets keep
  // the whole composition in view instead of clipping the outer windows.
  useEffect(() => {
    const el = collageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setFit(Math.min(1, el.clientWidth / COLLAGE_WIDTH));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [narrow]);

  const count = PREVIEW_PAGES.length;
  const step = (dir: number) => setActive((i) => (i + dir + count) % count);

  // Per-window internal scroll: stagger the pages so each drifts through its
  // own content at a slightly different rate.
  const lifts = useMemo(
    () =>
      PREVIEW_PAGES.map((_, i) =>
        Math.min(1, Math.max(0, progress * 1.15 - i * 0.045)),
      ),
    [progress],
  );

  return (
    <div ref={ref} className="w-full">
      <div className="flex items-end justify-between gap-4 mb-4 max-w-[1120px] mx-auto px-1">
        <p className="text-[11px] uppercase tracking-[0.2em] text-fg-subtle font-mono">
          Real pages · rendered live
        </p>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => step(-1)}
            className="w-7 h-7 rounded-lg border border-border-default flex items-center justify-center text-fg-muted hover:text-fg hover:bg-bg-muted transition-colors"
            aria-label="Previous preview"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-[11px] text-fg-muted tabular-nums w-12 text-center">
            {String(active + 1).padStart(2, "0")} /{" "}
            {String(count).padStart(2, "0")}
          </span>
          <button
            type="button"
            onClick={() => step(1)}
            className="w-7 h-7 rounded-lg border border-border-default flex items-center justify-center text-fg-muted hover:text-fg hover:bg-bg-muted transition-colors"
            aria-label="Next preview"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {narrow ? (
        <div className="relative mx-auto" style={{ width: 340, height: 260 }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={PREVIEW_PAGES[active].id}
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 flex justify-center"
            >
              {near && (
                <LiveWindow
                  page={PREVIEW_PAGES[active]}
                  index={active}
                  width={340}
                  height={248}
                  progress={lifts[active]}
                  onEnter={() => setExpandedIndex(active)}
                  actionLabel="Expand"
                  active
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      ) : (
        <div
          ref={collageRef}
          className="relative mx-auto w-full max-w-[1240px] [perspective:1600px] [perspective-origin:50%_30%]"
          style={{ height: 300 * fit }}
        >
          <div
            className="absolute left-0 top-0 origin-top-left"
            style={{
              width: COLLAGE_WIDTH,
              height: 300,
              transform: `scale(${fit})`,
            }}
          >
            {PREVIEW_PAGES.map((page, i) => {
              const l = LAYOUT[i];
              const isActive = i === active;
              // Keep the fixed composition but tilt it in 3D so the outer
              // windows read as layered depth rather than a flat strip.
              const depth = i === 2 ? 0 : i === 1 || i === 3 ? 14 : 30;
              return (
                <motion.div
                  key={page.id}
                  className="absolute"
                  style={{
                    left: l.left,
                    top: l.top,
                    zIndex: isActive ? 6 : l.z,
                    transform: `translateZ(${-depth}px)`,
                  }}
                  animate={{
                    y: reducedMotion ? 0 : isActive ? -12 : 0,
                    scale: isActive ? 1.04 : 1,
                    rotate: reducedMotion ? 0 : l.rotate,
                  }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  onMouseEnter={() => setActive(i)}
                >
                  {near && (
                    <LiveWindow
                      page={page}
                      index={i}
                      width={l.width}
                      height={l.height}
                      progress={lifts[i]}
                      onEnter={() => setExpandedIndex(i)}
                      actionLabel="Expand"
                    />
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      <ExpandedPreviewModal
        index={expandedIndex}
        onChangeIndex={setExpandedIndex}
        onClose={() => setExpandedIndex(null)}
      />
    </div>
  );
}

/* ── Expanded preview lightbox ───────────────────────────────────────────── */

interface ExpandedPreviewModalProps {
  index: number | null;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
}

function ExpandedPreviewModal({
  index,
  onChangeIndex,
  onClose,
}: ExpandedPreviewModalProps) {
  const { reducedMotion } = useTheme();
  const [bounds, setBounds] = useState({ width: 960, height: 618 });
  const count = PREVIEW_PAGES.length;
  const page = index !== null ? PREVIEW_PAGES[index] : null;

  useEffect(() => {
    if (index === null) return;
    const update = () => {
      const maxW = Math.min(PREVIEW_VIEWPORT.width, window.innerWidth - 32);
      const maxH = Math.min(PREVIEW_VIEWPORT.height, window.innerHeight - 120);
      const scale = Math.min(
        1,
        maxW / PREVIEW_VIEWPORT.width,
        maxH / PREVIEW_VIEWPORT.height,
      );
      setBounds({
        width: Math.max(280, Math.round(PREVIEW_VIEWPORT.width * scale)),
        height: Math.max(180, Math.round(PREVIEW_VIEWPORT.height * scale)),
      });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [index]);

  useEffect(() => {
    if (index === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        onChangeIndex((index - 1 + count) % count);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        onChangeIndex((index + 1) % count);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [index, count, onChangeIndex, onClose]);

  if (typeof document === "undefined") return null;

  const scale = bounds.width / PREVIEW_VIEWPORT.width;

  return createPortal(
    <AnimatePresence>
      {page && index !== null && (
        <motion.div
          key="preview-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${page.title} preview`}
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 backdrop-blur-sm p-3 sm:p-6"
        >
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="rounded-[18px] border border-border-strong bg-bg-base overflow-hidden shadow-[0_32px_90px_-20px_rgba(0,0,0,0.55)]"
            style={{ width: bounds.width }}
          >
            <div className="h-10 px-3.5 flex items-center gap-2 border-b border-border-default bg-bg-elevated/85">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500/80 shrink-0" />
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-400/90 shrink-0" />
              <span className="w-2.5 h-2.5 rounded-full bg-green-500/80 shrink-0" />
              <span className="ml-1.5 text-xs font-semibold text-fg truncate">
                {page.title}
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-fg-subtle shrink-0">
                <Lock className="w-3 h-3" /> studia{page.route}
              </span>

              <div className="ml-auto flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onChangeIndex((index - 1 + count) % count)}
                  className="w-7 h-7 rounded-lg border border-border-default flex items-center justify-center text-fg-muted hover:text-fg hover:bg-bg-muted transition-colors"
                  aria-label="Previous preview"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-[11px] text-fg-muted tabular-nums px-1">
                  {index + 1}/{count}
                </span>
                <button
                  type="button"
                  onClick={() => onChangeIndex((index + 1) % count)}
                  className="w-7 h-7 rounded-lg border border-border-default flex items-center justify-center text-fg-muted hover:text-fg hover:bg-bg-muted transition-colors"
                  aria-label="Next preview"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="ml-1 w-7 h-7 rounded-lg border border-border-default flex items-center justify-center text-fg-muted hover:text-fg hover:bg-bg-muted transition-colors"
                  aria-label="Close preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              className="relative overflow-hidden bg-bg-base"
              style={{ width: bounds.width, height: bounds.height }}
            >
              <div
                className="origin-top-left bg-bg-base pointer-events-none select-none"
                style={{
                  width: PREVIEW_VIEWPORT.width,
                  height: PREVIEW_VIEWPORT.height,
                  transform: `scale(${scale})`,
                }}
              >
                <PreviewModeProvider enabled>
                  <StoreProvider dataOverride={PREVIEW_DATA}>
                    <AlarmProvider readOnly>
                      <SoundProvider readOnly>
                        <ToastProvider readOnly>
                          <FocusTimerProvider>
                            <LivePage page={page} lift={0} />
                          </FocusTimerProvider>
                        </ToastProvider>
                      </SoundProvider>
                    </AlarmProvider>
                  </StoreProvider>
                </PreviewModeProvider>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/* ── Section C (scroll-reveal): overlapping miniature live windows ──────── */

interface ScrollPreviewDeckProps {
  onEnter?: () => void;
  onWindowRef: (index: number, el: HTMLDivElement | null) => void;
  onHoverChange?: (index: number | null) => void;
  onContentMetric: (
    index: number,
    contentEl: HTMLDivElement | null,
    overflow: number,
  ) => void;
}

export function ScrollPreviewDeck({
  onWindowRef,
  onHoverChange,
  onContentMetric,
}: ScrollPreviewDeckProps) {
  const [narrow, setNarrow] = useState(false);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const apply = () => setNarrow(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const winWidth = narrow ? 310 : 360;
  const winHeight = narrow ? 200 : 230;
  const containerWidth = narrow ? 320 : 940;
  const containerHeight = narrow ? 250 : 290;

  return (
    <div
      className="relative mx-auto"
      style={{ width: containerWidth, height: containerHeight }}
    >
      {PREVIEW_PAGES.map((page, i) => (
        <div
          key={page.id}
          ref={(el) => onWindowRef(i, el)}
          onMouseEnter={() => onHoverChange?.(i)}
          onMouseLeave={() => onHoverChange?.(null)}
          className="absolute will-change-transform"
          style={{
            left: narrow ? 5 : i * 145,
            top: narrow ? 22 : 30,
            width: winWidth,
            height: winHeight,
          }}
        >
          <LiveWindow
            page={page}
            index={i}
            width={winWidth}
            height={winHeight}
            progress={0}
            chromeHeight={22}
            showTitle
            onEnter={() => setExpandedIndex(i)}
            actionLabel="Expand"
            onContentMetric={(el, overflow) =>
              onContentMetric(i, el, overflow)
            }
            className="!rounded-[12px] !shadow-none"
          />
        </div>
      ))}
      <ExpandedPreviewModal
        index={expandedIndex}
        onChangeIndex={setExpandedIndex}
        onClose={() => setExpandedIndex(null)}
      />
    </div>
  );
}
