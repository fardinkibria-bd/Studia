import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Github,
  CalendarDays,
  BookOpen,
  BarChart3,
  Timer,
  Target,
  RefreshCw,
  Check,
  Zap,
  // Moon,
  // Sun,
} from "lucide-react";
import { useTheme } from "@/store/ThemeContext";
import { Button } from "@/components/ui/Button";
import { BrandIcon } from "@/components/landing/PuzzleLogo";
import { PuzzleLayer } from "@/components/landing/PuzzleLayer";
import { OrbitOfKnowledge } from "@/components/landing/OrbitOfKnowledge";
import { applyPuzzleFrame, buildPieceWaypoints } from "@/lib/puzzleMotion";
import {
  DashboardShowcase,
  PreviewShowcase,
  ScrollPreviewDeck,
} from "@/components/landing/LivePreview";

interface LandingProps {
  onEnter: () => void;
}

const features = [
  {
    icon: CalendarDays,
    color: "#3b82f6",
    title: "Smart Scheduling",
    desc: "Routines that fit your week around class times.",
  },
  {
    icon: BookOpen,
    color: "#06b6d4",
    title: "Homework Manager",
    desc: "Assignments, due dates and priorities in one list.",
  },
  {
    icon: RefreshCw,
    color: "#f59e0b",
    title: "Revision Tracker",
    desc: "Spaced revision keeps every topic fresh.",
  },
  {
    icon: BarChart3,
    color: "#10b981",
    title: "Deep Analytics",
    desc: "See exactly where your study time goes.",
  },
  {
    icon: Timer,
    color: "#6366f1",
    title: "Focus Mode",
    desc: "Pomodoro, timer and calming sounds.",
  },
  {
    icon: Target,
    color: "#ef4444",
    title: "Goals & Streaks",
    desc: "Build momentum one day at a time.",
  },
];

const workflow = [
  {
    title: "See your day at a glance.",
    desc: "A calm overview of today's sessions and deadlines.",
  },
  {
    title: "Plan your week.",
    desc: "Drag routines into a week that actually fits.",
  },
  {
    title: "Focus and execute.",
    desc: "One task, one timer, the right background sound.",
  },
  {
    title: "Review and improve.",
    desc: "Analytics show what works; streaks keep you going.",
  },
];

const heroStats = [
  { value: "10", label: "Integrated tools" },
  { value: "0", label: "Accounts needed" },
  { value: "100%", label: "Works offline" },
];

const toolStrip = [
  "Calendar",
  "Homework",
  "Revision",
  "Focus",
  "Analytics",
  "Goals",
  "To-do",
  "Pomodoro",
];

function ToolMarquee({ className = "" }: { className?: string }) {
  return (
    <div className={`marquee overflow-hidden ${className}`} aria-hidden>
      <div className="marquee__group">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center shrink-0">
            {[...toolStrip, ...toolStrip].map((t, idx) => (
              <span
                key={`${copy}-${idx}-${t}`}
                className="flex items-center gap-6 pr-6 text-sm font-medium text-fg whitespace-nowrap"
              >
                {t}
                <span className="w-1 h-1 rounded-full bg-border-strong" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

const dashboardStats = [
  { label: "Today's tasks", value: "5 pending" },
  { label: "Study streak", value: "12 days" },
  { label: "This week", value: "14.5h" },
  { label: "Progress", value: "68%" },
];

const NARRATIVE_LABELS: [number, string][] = [
  [0, "Scroll to begin ↓"],
  [0.24, "Your dashboard, live"],
  [0.45, "Features you need"],
  [0.63, "Live previews"],
  [0.85, "Workflow that works"],
  [0.95, "Get started — it's free"],
];

const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ez = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const stp = (p: number, a: number, b: number) => ez(cl((p - a) / (b - a)));

export default function Landing({ onEnter }: LandingProps) {
  const { /*theme, toggle,*/ reducedMotion } = useTheme();
  const [statusLabel, setStatusLabel] = useState(NARRATIVE_LABELS[0][1]);

  const scRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pbRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLSpanElement>(null);

  const heroRef = useRef<HTMLElement>(null);
  const dlRef = useRef<HTMLElement>(null);
  const dwRef = useRef<HTMLDivElement>(null);
  const rvRefs = useRef<(HTMLDivElement | null)[]>([]);

  const flRef = useRef<HTMLElement>(null);
  const fcRefs = useRef<(HTMLDivElement | null)[]>([]);

  const plRef = useRef<HTMLElement>(null);
  const mwRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hoveredPreviewRef = useRef<number | null>(null);
  const hoverMixRef = useRef<number[]>([0, 0, 0, 0, 0]);
  const mwContentsRef = useRef<
    { el: HTMLDivElement | null; overflow: number }[]
  >([
    { el: null, overflow: 0 },
    { el: null, overflow: 0 },
    { el: null, overflow: 0 },
    { el: null, overflow: 0 },
    { el: null, overflow: 0 },
  ]);

  const dashContentRef = useRef<{
    el: HTMLDivElement | null;
    overflow: number;
  }>({ el: null, overflow: 0 });

  const wlRef = useRef<HTMLElement>(null);
  const wsRefs = useRef<(HTMLDivElement | null)[]>([]);

  const clRef = useRef<HTMLElement>(null);
  const pieceRefs = useRef<(HTMLDivElement | null)[]>([]);

  const scrollToProgress = (targetP: number) => {
    const sc = scRef.current;
    if (!sc) return;
    const max = Math.max(1, sc.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: targetP * max,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  useEffect(() => {
    if (reducedMotion) return;

    let P = 0;
    let T = 0;
    let K = 1;
    let KDash = 1;
    let W = window.innerWidth;
    let H = window.innerHeight;
    let WP: ReturnType<typeof buildPieceWaypoints> = [];
    let rafId = 0;
    let lastTime = performance.now();
    let lastLabel = NARRATIVE_LABELS[0][1];

    const layout = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      const mobile = W < 768;
      K = mobile ? 1 : Math.min(1, W / 1080, H / 800);
      KDash = mobile ? 1 : Math.min(1, W / 1080, (H - 120) / 730);

      const slot = slotRef.current;
      const stage = stageRef.current;
      if (slot && stage) {
        const sr = slot.getBoundingClientRect();
        const stRect = stage.getBoundingClientRect();
        const slotCenter = {
          x: sr.left - stRect.left + sr.width / 2,
          y: sr.top - stRect.top + sr.height / 2,
          width: sr.width,
        };
        WP = buildPieceWaypoints(slotCenter, W, H);
      }
    };

    const upd = () => {
      const sc = scRef.current;
      if (!sc) return;
      T = cl(
        window.scrollY / Math.max(1, sc.offsetHeight - window.innerHeight),
      );
    };

    const setLayer = (
      el: HTMLElement | null,
      opacity: number,
      transform?: string,
      interactive = true,
    ) => {
      if (!el) return;
      el.style.opacity = String(opacity);
      if (transform !== undefined) el.style.transform = transform;
      const visible = opacity > 0.005;
      el.style.visibility = visible ? "visible" : "hidden";
      el.style.pointerEvents = interactive && opacity > 0.25 ? "auto" : "none";
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const lerp = 1 - Math.exp(-6.5 * dt);
      P += (T - P) * lerp;
      if (Math.abs(T - P) < 5e-5) P = T;

      const mobile = W < 768;

      /* Hero */
      const h = stp(P, 0.06, 0.14);
      setLayer(
        heroRef.current,
        1 - h,
        `translateY(${-h * 60}px) scale(${1 - h * 0.05})`,
      );

      /* Nav slot placeholder */
      if (slotRef.current) {
        slotRef.current.style.opacity = String(
          0.9 * stp(P, 0.09, 0.16) * (1 - stp(P, 0.91, 0.96)),
        );
      }

      /* Section A: Dashboard (screenshot part preserved) */
      const en = stp(P, 0.24, 0.335);
      const ex = stp(P, 0.405, 0.45);
      const dlOpacity = cl(en * 4) * (1 - ex);
      setLayer(dlRef.current, dlOpacity);
      if (dwRef.current) {
        dwRef.current.style.transform = `scale(${KDash * (0.8 + 0.2 * en - 0.05 * ex)}) rotateX(${(1 - en) * 16}deg) translateY(${-ex * 70}px)`;
        dwRef.current.style.clipPath = `inset(${(1 - en) * 47}% ${(1 - en) * 47}% round 18px)`;
      }
      rvRefs.current.forEach((el, j) => {
        if (!el) return;
        const t = stp(P, 0.335 + j * 0.014, 0.335 + (j + 1) * 0.014);
        el.style.opacity = String(t);
        el.style.transform = `translateY(${(1 - t) * 16}px)`;
      });
      if (dashContentRef.current.el) {
        const dashProgress = ez(cl((P - 0.335) / 0.065));
        const lift = dashProgress * 0.48 * dashContentRef.current.overflow;
        dashContentRef.current.el.style.transform = `translate3d(0,${-lift.toFixed(2)}px,0)`;
      }

      /* Section B: Features */
      const fx = stp(P, 0.59, 0.63);
      const flOpacity = stp(P, 0.455, 0.48) * (1 - fx);
      setLayer(
        flRef.current,
        flOpacity,
        `translateY(${-fx * 60}px) scale(${K})`,
      );
      fcRefs.current.forEach((el, j) => {
        if (!el) return;
        const t = stp(P, 0.48 + j * 0.016, 0.48 + (j + 1) * 0.016);
        el.style.opacity = String(t);
        el.style.transform = `translate(${(1 - t) * 80}px,${(1 - t) * 50}px) rotateX(${(1 - t) * 20}deg) scale(${0.92 + 0.08 * t})`;
      });

      /* Section C: Live App Previews */
      const px = stp(P, 0.815, 0.85);
      const f = cl((P - 0.69) / 0.028, 0, 4.0);
      const plOpacity = stp(P, 0.64, 0.665) * (1 - px);
      setLayer(
        plRef.current,
        plOpacity,
        `translateY(${-px * 60}px) scale(${K})`,
      );
      const hoverLerp = 1 - Math.exp(-12 * dt);
      mwRefs.current.forEach((w, i) => {
        if (!w) return;
        const e = stp(P, 0.665 + i * 0.012, 0.665 + (i + 1) * 0.012);
        const d = Math.abs(f - i);
        const a = cl(1 - d, 0, 1);

        const targetHover = hoveredPreviewRef.current === i && e > 0.8 ? 1 : 0;
        const hMix =
          hoverMixRef.current[i] +
          (targetHover - hoverMixRef.current[i]) * hoverLerp;
        hoverMixRef.current[i] = hMix < 0.001 && targetHover === 0 ? 0 : hMix;

        w.style.opacity = String(e);
        w.style.zIndex =
          hMix > 0.15
            ? String(20 + Math.round(hMix * 10))
            : String(10 - Math.round(d * 2));

        const baseRotate = (i - 2) * 1.6 * (1 - a * 0.7) - (1 - e) * 12;
        const hoverLift = hMix * 20;
        const hoverScale = hMix * 0.065;

        if (mobile) {
          w.style.transform = `translate3d(${(i - Math.min(4, f)) * 28}px,${(1 - e) * 120 - a * 10 - hoverLift}px,0) scale(${0.88 + 0.04 * e + 0.08 * a + hoverScale})`;
        } else {
          w.style.transform = `translate3d(${-(1 - e) * 340}px,${(1 - e) * 260 - a * 14 - hoverLift}px,0) rotate(${baseRotate * (1 - hMix)}deg) scale(${0.92 + 0.04 * e + 0.08 * a + hoverScale})`;
        }
        w.style.boxShadow = `0 ${10 + a * 26 + hMix * 28}px ${28 + a * 34 + hMix * 36}px rgba(0,0,0,${0.1 + a * 0.1 + hMix * 0.14})`;

        const content = mwContentsRef.current[i];
        if (content?.el) {
          const scrollSpan = ez(cl((P - (0.685 + i * 0.014)) / 0.095));
          const lift = content.overflow * scrollSpan;
          content.el.style.transform = `translate3d(0,${-lift.toFixed(2)}px,0)`;
        }
      });

      /* Section D: Workflow */
      const wx = stp(P, 0.925, 0.95);
      const wlOpacity = stp(P, 0.855, 0.875) * (1 - wx);
      setLayer(
        wlRef.current,
        wlOpacity,
        `translateY(${-wx * 50}px) scale(${K})`,
      );
      wsRefs.current.forEach((el, j) => {
        if (!el) return;
        const t = stp(P, 0.875 + j * 0.012, 0.875 + (j + 1) * 0.012);
        el.style.opacity = String(t);
        el.style.transform = `translate(${(1 - t) * 60}px,${(1 - t) * 60}px)`;
      });

      /* Section E: Final CTA */
      const ct = stp(P, 0.955, 0.99);
      setLayer(clRef.current, ct, `translateY(${(1 - ct) * 30}px) scale(${K})`);

      /* Puzzle pieces */
      applyPuzzleFrame(pieceRefs.current, WP, P);

      /* Progress bar */
      if (pbRef.current) {
        pbRef.current.style.transform = `scaleX(${P})`;
      }

      /* Bottom status pill */
      let nextLabel = NARRATIVE_LABELS[0][1];
      for (const [threshold, text] of NARRATIVE_LABELS) {
        if (P >= threshold) nextLabel = text;
      }
      if (nextLabel !== lastLabel) {
        lastLabel = nextLabel;
        setStatusLabel(nextLabel);
      }

      rafId = requestAnimationFrame(frame);
    };

    layout();
    upd();
    P = T;
    rafId = requestAnimationFrame(frame);

    const onResize = () => {
      layout();
      upd();
    };
    window.addEventListener("scroll", upd, { passive: true });
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(layout);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", upd);
      window.removeEventListener("resize", onResize);
    };
  }, [reducedMotion]);

  if (reducedMotion) {
    return (
      <div className="min-h-screen bg-bg-base text-fg overflow-x-hidden">
        <header className="sticky top-0 z-50 h-[76px] bg-bg-base border-b border-border-default">
          <div className="max-w-[1200px] mx-auto h-full px-6 flex items-center gap-2.5">
            <BrandIcon className="w-10 h-10 rounded-[11px] border border-border-default shrink-0" />
            <span className="font-brand text-[26px] leading-none font-semibold text-fg">
              Studia
            </span>
            <nav className="hidden md:flex items-center gap-9 mx-auto">
              <a
                href="#features"
                className="text-sm font-medium text-fg hover:opacity-70"
              >
                Features
              </a>
              <a
                href="#preview"
                className="text-sm font-medium text-fg hover:opacity-70"
              >
                Preview
              </a>
              <a
                href="#workflow"
                className="text-sm font-medium text-fg hover:opacity-70"
              >
                Workflow
              </a>
            </nav>
            <div className="ml-auto md:ml-0 flex items-center gap-2">
              {/* <button
                onClick={toggle}
                className="w-9 h-9 rounded-[10px] flex items-center justify-center text-fg-muted hover:text-fg hover:bg-bg-muted transition-colors"
                aria-label={
                  theme === "dark" ? "Use light theme" : "Use dark theme"
                }
              >
                {theme === "dark" ? (
                  <Sun className="w-[18px] h-[18px]" />
                ) : (
                  <Moon className="w-[18px] h-[18px]" />
                )}
              </button> */}
              <Button
                size="sm"
                onClick={() =>
                  window.open(
                    "https://github.com/fardinkibria-bd/Studia",
                    "_blank",
                  )
                }
              >
                GitHub <Github className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  window.open("https://about-fardin.netlify.app/", "_blank")
                }
              >
                About me
              </Button>
            </div>
          </div>
        </header>

        <main className="px-4 sm:px-6 py-12 space-y-24">
          <section className="max-w-[1100px] mx-auto">
            <div className="relative bg-bg-surface border border-border-default rounded-[24px] sm:rounded-[30px] p-5 sm:p-14 lg:min-h-[440px] lg:pr-[430px]">
              <div className="max-w-[580px]">
                <h1 className="font-display text-4xl sm:text-6xl leading-none">
                  Plan smarter.
                  <br />
                  <span className="text-soft font-greeting">Study better.</span>
                </h1>
                <p className="max-w-[580px] text-fg-muted text-[15px] sm:text-lg my-4 sm:my-6">
                  Organize your entire academic life in one quiet place. Routines,
                  homework, revision, exams, focus sessions and analytics — built
                  to keep you consistent.
                </p>
                <div className="flex flex-wrap gap-2.5 sm:gap-3">
                  <Button size="lg" onClick={() => scrollToProgress(1.0)}>
                    Get started — it's free <ArrowRight className="w-4 h-4" />
                  </Button>
                  <Button
                    size="lg"
                    variant="secondary"
                    onClick={() =>
                      document
                        .getElementById("dashboard-preview")
                        ?.scrollIntoView()
                    }
                  >
                    See it in action
                  </Button>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 sm:gap-5 mt-5 sm:mt-7 text-xs sm:text-sm text-fg-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-fg" /> No setup required
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-fg" /> Works offline
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-fg" /> Your data stays on
                    device
                  </span>
                </div>
              </div>
              <OrbitOfKnowledge
                reduced
                className="w-[min(320px,100%)] sm:w-[min(380px,100%)] h-[170px] sm:h-[240px] mx-auto mt-4 sm:mt-6 lg:mt-0 lg:mx-0 lg:absolute lg:right-9 lg:top-1/2 lg:-translate-y-1/2 lg:w-[420px] lg:h-[300px]"
              />
            </div>
            <div className="flex justify-between mt-7 px-1.5">
              {heroStats.map((stat) => (
                <div key={stat.label}>
                  <b className="font-display text-3xl block">{stat.value}</b>
                  <small className="text-fg-muted text-sm">{stat.label}</small>
                </div>
              ))}
            </div>
            <ToolMarquee className="mt-8" />
          </section>

          <section id="dashboard-preview" className="max-w-[880px] mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-5">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-fg-subtle font-mono">
                  01 — The day, at a glance
                </p>
                <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-medium tracking-[-0.02em]">
                  Your dashboard,{" "}
                  <span className="text-soft font-title">already running.</span>
                </h2>
              </div>
              <p className="text-sm text-fg-muted max-w-[36ch] leading-relaxed">
                Tasks, schedule, exams and progress — the real dashboard,
                rendered live.
              </p>
            </div>
            <DashboardShowcase progress={0.25} onEnter={onEnter} eager />
            <div className="max-w-[860px] mx-auto mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {dashboardStats.map((stat) => (
                <div
                  key={stat.label}
                  className="card-base !rounded-[12px] px-3 py-2.5"
                >
                  <p className="text-[11px] text-fg-muted">{stat.label}</p>
                  <p className="font-display text-lg font-medium tabular-nums">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section id="features" className="max-w-[1000px] mx-auto">
            <h2 className="font-display text-3xl sm:text-4xl text-center mb-8">
              Everything you need{" "}
              <span className="text-soft font-title">to stay on track.</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {features.map((f) => (
                <div
                  key={f.title}
                  className="bg-bg-surface border border-border-default rounded-[20px] p-6"
                >
                  <div
                    className="w-[38px] h-[38px] rounded-[11px] flex items-center justify-center mb-7"
                    style={{
                      backgroundColor: `${f.color}22`,
                      boxShadow: `inset 0 0 0 2px ${f.color}`,
                    }}
                  >
                    <f.icon className="w-4 h-4" style={{ color: f.color }} />
                  </div>
                  <h3 className="font-display text-lg mb-1.5">{f.title}</h3>
                  <p className="text-sm text-fg-muted">{f.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section id="preview" className="max-w-[1120px] mx-auto">
            <p className="text-center text-sm text-fg-muted mb-4">
              Real application pages, live inside the scroll
            </p>
            <PreviewShowcase progress={0.2} onEnter={onEnter} />
          </section>

          <section id="workflow" className="max-w-[1000px] mx-auto">
            <h2 className="font-display text-3xl sm:text-4xl text-center mb-9">
              Built for how students{" "}
              <span className="text-soft font-title">actually work.</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
              {workflow.map((w, i) => (
                <div key={w.title} className="border-t-2 border-fg pt-3.5">
                  <b className="text-xs text-fg-muted font-medium">
                    Step {i + 1}
                  </b>
                  <h3 className="font-display text-xl my-1.5">{w.title}</h3>
                  <p className="text-sm text-fg-muted">{w.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="max-w-xl mx-auto text-center py-8">
            <BrandIcon className="mx-auto mb-6 w-20 h-20 rounded-[20px] border border-border-default" />
            <h2 className="font-display text-3xl sm:text-5xl mb-6">
              Ready to study smarter?
            </h2>
            <Button size="lg" onClick={onEnter}>
              Get started — it’s free <ArrowRight className="w-4 h-4" />
            </Button>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="bg-bg-base text-fg">
      {/* Top scroll progress bar */}
      <div
        ref={pbRef}
        aria-hidden
        className="fixed top-0 left-0 right-0 h-[3px] bg-[#3b82f6] z-50 origin-left will-change-transform"
        style={{ transform: "scaleX(0)" }}
      />

      {/* 1200vh scroll container for smooth pacing */}
      <div ref={scRef} style={{ height: "1200vh" }}>
        {/* Sticky 100vh stage with 3D perspective */}
        <div
          ref={stageRef}
          className="sticky top-0 h-screen overflow-hidden"
          style={{ perspective: "1400px" }}
        >
          {/* Navigation bar */}
          <header className="absolute top-0 left-0 right-0 h-[76px] z-20 bg-bg-base border-b border-border-default">
            <div className="max-w-[1200px] mx-auto h-full px-4 sm:px-6 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => scrollToProgress(0)}
                className="flex items-center gap-2.5 group"
                aria-label="Studia — back to top"
              >
                <span
                  ref={slotRef}
                  className="w-9 h-9 sm:w-11 sm:h-11 rounded-[10px] sm:rounded-[12px] bg-bg-surface block shrink-0"
                  style={{ opacity: 0 }}
                  aria-hidden
                />
                <span className="font-brand text-[24px] sm:text-[26px] leading-none font-semibold text-fg group-hover:opacity-75 transition-opacity">
                  Studia
                </span>
              </button>

              <nav
                className="hidden md:flex items-center gap-9 mx-auto"
                aria-label="Landing"
              >
                {[
                  { label: "Features", p: 0.58 },
                  { label: "Preview", p: 0.76 },
                  { label: "Workflow", p: 0.92 },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => scrollToProgress(item.p)}
                    className="text-sm font-medium text-fg hover:opacity-65 transition-opacity cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </nav>

              <div className="ml-auto md:ml-0 flex items-center gap-2">
                {/* <button
                  type="button"
                  onClick={toggle}
                  className="w-9 h-9 rounded-[10px] flex items-center justify-center text-fg-muted hover:text-fg hover:bg-bg-muted transition-colors"
                  aria-label={
                    theme === "dark" ? "Use light theme" : "Use dark theme"
                  }
                >
                  {theme === "dark" ? (
                    <Sun className="w-[18px] h-[18px]" />
                  ) : (
                    <Moon className="w-[18px] h-[18px]" />
                  )}
                </button> */}
                <Button
                  size="sm"
                  onClick={() =>
                    window.open(
                      "https://github.com/fardinkibria-bd/Studia",
                      "_blank",
                    )
                  }
                >
                  GitHub <Github className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    window.open("https://about-fardin.netlify.app/", "_blank")
                  }
                >
                  About me
                </Button>
              </div>
            </div>
          </header>

          {/* Hero Layer */}
          <section
            ref={heroRef}
            className="absolute inset-0 pt-[84px] sm:pt-[112px] flex flex-col items-center justify-start px-4"
            style={{ opacity: 1 }}
          >
            <div className="relative w-[min(1100px,92vw)] bg-bg-surface border border-border-default rounded-[24px] sm:rounded-[30px] p-5 sm:px-14 sm:pt-12 sm:pb-14 lg:min-h-[440px] lg:pr-[430px]">
              <div className="max-w-[580px]">
                <h1 className="font-display font-normal text-[clamp(30px,5.6vw,66px)] leading-[1.02] tracking-[-0.02em]">
                  Plan smarter.
                  <br />
                  <span className="text-soft font-greeting">Study better.</span>
                </h1>
                <p className="max-w-[580px] text-fg-muted text-[14px] sm:text-[18px] leading-relaxed my-3.5 sm:my-[26px]">
                  Organize your entire academic life in one quiet place. Routines,
                  homework, revision, exams, focus sessions and analytics — built
                  to keep you consistent.
                </p>
                <div className="flex flex-wrap gap-2.5 sm:gap-3">
                  <Button size="lg" onClick={() => scrollToProgress(1.0)}>
                    Get started — it's free <ArrowRight className="w-4 h-4" />
                  </Button>
                  <Button
                    size="lg"
                    variant="secondary"
                    onClick={() => scrollToProgress(0.36)}
                  >
                    See it in action
                  </Button>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 sm:gap-x-5 sm:gap-y-2 mt-4 sm:mt-[26px] text-[12px] sm:text-[14px] text-fg-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-fg" /> No setup required
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-fg" /> Works offline
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-fg" /> Your data stays on
                    device
                  </span>
                </div>
              </div>
              <OrbitOfKnowledge
                reduced={reducedMotion}
                className="w-[min(320px,100%)] sm:w-[min(380px,100%)] h-[168px] sm:h-[240px] mx-auto mt-3 sm:mt-6 lg:mt-0 lg:mx-0 lg:absolute lg:right-9 lg:top-1/2 lg:-translate-y-1/2 lg:w-[420px] lg:h-[300px]"
              />
            </div>

            <div className="w-[min(1100px,92vw)] flex justify-between mt-4 sm:mt-7 px-1.5">
              {heroStats.map((stat) => (
                <div key={stat.label}>
                  <b className="font-display text-2xl sm:text-[34px] leading-none block">
                    {stat.value}
                  </b>
                  <small className="text-fg-muted text-xs sm:text-[15px] mt-1 block">
                    {stat.label}
                  </small>
                </div>
              ))}
            </div>
            <ToolMarquee className="w-[min(1100px,92vw)] mt-5 sm:mt-8" />
          </section>

          {/* Section A: Dashboard (preserving the screenshot's heading + live DashboardShowcase + stat cards) */}
          <section
            ref={dlRef}
            aria-label="Dashboard preview"
            className="absolute inset-0 pt-[76px] pb-10 flex flex-col items-center justify-center pointer-events-none"
            style={{ opacity: 0, visibility: "hidden" }}
          >
            <div
              ref={dwRef}
              className="w-[min(880px,92vw)] origin-center"
              style={{
                clipPath: "inset(47% 47% round 18px)",
              }}
            >
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 sm:gap-3 mb-4 max-w-[880px] mx-auto">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-fg-subtle font-mono">
                    01 — The day, at a glance
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-medium tracking-[-0.02em]">
                    Your dashboard,{" "}
                    <span className="text-soft font-title">
                      already running.
                    </span>
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-fg-muted max-w-[36ch] leading-relaxed">
                  Tasks, schedule, exams and progress — the real dashboard,
                  rendered live.
                </p>
              </div>

              <DashboardShowcase
                progress={0}
                onEnter={onEnter}
                eager
                onContentMetric={(el, overflow) => {
                  dashContentRef.current = { el, overflow };
                }}
              />

              <div className="max-w-[860px] mx-auto mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {dashboardStats.map((stat, i) => (
                  <div
                    key={stat.label}
                    ref={(node) => {
                      rvRefs.current[i] = node;
                    }}
                    className="card-base !rounded-[12px] px-3 py-2.5"
                    style={{ opacity: 0 }}
                  >
                    <p className="text-[11px] text-fg-muted">{stat.label}</p>
                    <p className="font-display text-base sm:text-lg font-medium tabular-nums">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Section B: Features */}
          <section
            ref={flRef}
            className="absolute inset-0 pt-[76px] pb-10 flex flex-col items-center justify-center pointer-events-none px-4"
            style={{ opacity: 0, visibility: "hidden" }}
          >
            <h2 className="text-center font-display text-[clamp(24px,4vw,44px)] leading-[1.1] mb-6 sm:mb-[30px] max-w-[900px]">
              Everything you need{" "}
              <span className="text-soft font-title">to stay on track.</span>
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 w-[min(1000px,92vw)]">
              {features.map((f, i) => (
                <div
                  key={f.title}
                  ref={(node) => {
                    fcRefs.current[i] = node;
                  }}
                  className="bg-bg-surface border border-border-default hover:border-fg/30 transition-colors duration-200 rounded-[16px] sm:rounded-[20px] p-4 sm:p-[22px] sm:min-h-[150px]"
                  style={{ opacity: 0 }}
                >
                  <div
                    className="w-8 h-8 sm:w-[38px] sm:h-[38px] rounded-[9px] sm:rounded-[11px] flex items-center justify-center mb-4 sm:mb-7"
                    style={{
                      backgroundColor: `${f.color}22`,
                      boxShadow: `inset 0 0 0 2px ${f.color}`,
                    }}
                  >
                    <f.icon className="w-4 h-4" style={{ color: f.color }} />
                  </div>
                  <h3 className="font-display text-[15px] sm:text-[19px] mb-1 sm:mb-1.5">
                    {f.title}
                  </h3>
                  <p className="text-fg-muted text-xs sm:text-[14px] leading-snug">
                    {f.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Section C: Live App Previews */}
          <section
            ref={plRef}
            className="absolute inset-0 pt-[76px] pb-10 flex flex-col items-center justify-center pointer-events-none px-4"
            style={{ opacity: 0, visibility: "hidden" }}
          >
            <p className="text-fg-muted text-[13px] mb-2 text-center">
              Real application pages, live inside the scroll
            </p>
            <ScrollPreviewDeck
              onEnter={onEnter}
              onWindowRef={(i, el) => {
                mwRefs.current[i] = el;
              }}
              onHoverChange={(idx) => {
                hoveredPreviewRef.current = idx;
              }}
              onContentMetric={(i, el, overflow) => {
                mwContentsRef.current[i] = { el, overflow };
              }}
            />
          </section>

          {/* Section D: Workflow */}
          <section
            ref={wlRef}
            className="absolute inset-0 pt-[76px] pb-10 flex flex-col items-center justify-center pointer-events-none px-4"
            style={{ opacity: 0, visibility: "hidden" }}
          >
            <h2 className="text-center font-display text-[clamp(24px,4vw,44px)] leading-[1.1] max-w-[900px]">
              Built for how students{" "}
              <span className="text-soft font-title">actually work.</span>
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-7 w-[min(1000px,92vw)] mt-6 sm:mt-9">
              {workflow.map((w, i) => (
                <div
                  key={w.title}
                  ref={(node) => {
                    wsRefs.current[i] = node;
                  }}
                  className="border-t-2 border-fg pt-3.5"
                  style={{ opacity: 0 }}
                >
                  <b className="text-xs text-fg-muted font-medium">
                    Step {i + 1}
                  </b>
                  <h3 className="font-display text-base sm:text-[21px] my-1.5 leading-snug">
                    {w.title}
                  </h3>
                  <p className="text-fg-muted text-xs sm:text-sm leading-relaxed">
                    {w.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Section E: Final CTA */}
          <section
            ref={clRef}
            className="absolute inset-0 pt-[76px] flex flex-col items-center justify-center pointer-events-none"
            style={{ opacity: 0, visibility: "hidden" }}
          >
            <div
              className="text-center absolute left-0 right-0 px-4"
              style={{ top: "calc(38% + 96px)" }}
            >
              <h2 className="font-display text-[clamp(30px,5vw,54px)] leading-[1.08] mb-6">
                Ready to study smarter?
              </h2>
              <Button size="lg" onClick={onEnter}>
                Get started — it’s free <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </section>

          {/* 4-piece scroll-driven puzzle logo */}
          <PuzzleLayer
            reduced={reducedMotion}
            onPieceRef={(i, node) => {
              pieceRefs.current[i] = node;
            }}
          />

          {/* Bottom stage pill */}
          <div className="absolute left-1/2 bottom-[14px] -translate-x-1/2 z-40 bg-bg-elevated border border-border-default rounded-[20px] px-[14px] py-[5px] text-[12px] text-fg-muted whitespace-nowrap">
            {statusLabel}
          </div>
        </div>
      </div>
    </div>
  );
}
