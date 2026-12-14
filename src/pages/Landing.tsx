import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  BookOpen,
  BarChart3,
  Timer,
  Target,
  RefreshCw,
  Check,
  Zap,
  Moon,
  Sun,
} from "lucide-react";
import { useRef } from "react";
import { useTheme } from "@/store/ThemeContext";
import { Button } from "@/components/ui/Button";
import { easeOut } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface LandingProps {
  onEnter: () => void;
}

const features = [
  {
    icon: CalendarDays,
    title: "Smart Scheduling",
    desc: "Build daily routines with drag-and-drop ease. Assign subjects, set durations, and plan breaks.",
  },
  {
    icon: BookOpen,
    title: "Homework Manager",
    desc: "Never miss a deadline. Filter, sort, and prioritize assignments with clear visual indicators.",
  },
  {
    icon: RefreshCw,
    title: "Revision Tracker",
    desc: "Schedule revisions, track confidence levels, and watch your progress build over time.",
  },
  {
    icon: BarChart3,
    title: "Deep Analytics",
    desc: "Interactive charts reveal your study patterns, productivity trends, and subject performance.",
  },
  {
    icon: Timer,
    title: "Focus Mode",
    desc: "A distraction-free timer with Pomodoro support helps you build deep study habits.",
  },
  {
    icon: Target,
    title: "Goals & Streaks",
    desc: "Set academic goals, maintain streaks, and keep momentum toward what matters.",
  },
];

const workflow = [
  {
    title: "See your day at a glance",
    desc: "Open the dashboard and instantly know what to study, what's due, and where you stand.",
  },
  {
    title: "Plan your week",
    desc: "Move subjects into your schedule, assign homework, and block time for revision — all visually.",
  },
  {
    title: "Focus and execute",
    desc: "Start a focus session, track your time, and check off tasks as you go.",
  },
  {
    title: "Review and improve",
    desc: "Analytics reveal your patterns so you can study smarter, not just harder.",
  },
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

const heroStats = [
  { value: "10", label: "Integrated tools" },
  { value: "0", label: "Accounts needed" },
  { value: "100%", label: "Works offline" },
];

/* ── shared motion ─────────────────────────────────────────────────────── */

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const riseVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: easeOut } },
};

export default function Landing({ onEnter }: LandingProps) {
  const { theme, toggle, reducedMotion } = useTheme();
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const previewY = useTransform(
    scrollYProgress,
    [0, 1],
    reducedMotion ? [0, 0] : [0, 60],
  );
  const previewScale = useTransform(
    scrollYProgress,
    [0, 1],
    reducedMotion ? [1, 1] : [1, 0.94],
  );

  const initial = reducedMotion ? false : "hidden";

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
    });

  const statBars = [40, 65, 30, 80, 55, 90, 70];

  return (
    <div className="min-h-screen bg-bg-base text-fg overflow-x-hidden">
      {/* Nav ------------------------------------------------------------ */}
      <header className="fixed top-0 inset-x-0 z-50 border-b border-border-default bg-bg-base/85 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            onClick={() => scrollTo("top")}
            className="flex items-center gap-2.5 group"
            aria-label="Studia — back to top"
          >
            <img
              src={`${import.meta.env.BASE_URL}logo.jpg`}
              alt=""
              className="w-8 h-8 rounded-[9px] object-cover border border-border-default"
            />
            <span className="font-brand text-2xl text-fg group-hover:opacity-70 transition-opacity">
              Studia
            </span>
          </button>

          <nav
            className="hidden md:flex items-center gap-8"
            aria-label="Landing"
          >
            {[
              { label: "Features", id: "features" },
              { label: "Preview", id: "preview" },
              { label: "Workflow", id: "workflow" },
            ].map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo(l.id);
                }}
                className="text-sm text-fg hover:opacity-60 transition-opacity"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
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
            </button>
            <Button size="sm" onClick={onEnter}>
              Open app <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero --------------------------------------------------------- */}
        <section ref={heroRef} className="pt-28 sm:pt-32 pb-8 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto">
            <motion.div
              className="surface-panel relative overflow-hidden"
              initial={initial}
              animate="show"
              variants={containerVariants}
            >
              <div className="relative z-10 px-6 sm:px-10 lg:px-16 py-12 lg:py-20 max-w-3xl">
                <motion.h1
                  variants={riseVariants}
                  className="font-display font-medium tracking-[-0.02em] leading-[1.05] text-4xl sm:text-5xl lg:text-6xl"
                >
                  Plan smarter.
                  <br />
                  <span className="text-soft font-greeting">Study better.</span>
                </motion.h1>

                <motion.p
                  variants={riseVariants}
                  className="mt-6 text-base sm:text-lg leading-relaxed text-fg-muted max-w-[46ch]"
                >
                  Organize your entire academic life in one quiet place.
                  Routines, homework, revision, exams, focus sessions and
                  analytics — built to keep you consistent.
                </motion.p>

                <motion.div
                  variants={riseVariants}
                  className="mt-8 flex flex-col sm:flex-row gap-3"
                >
                  <Button size="lg" onClick={onEnter}>
                    Get started — it's free <ArrowRight className="w-5 h-5" />
                  </Button>
                  <Button
                    size="lg"
                    variant="secondary"
                    onClick={() => scrollTo("preview")}
                  >
                    See it in action
                  </Button>
                </motion.div>

                <motion.ul
                  variants={riseVariants}
                  className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-fg-muted"
                >
                  <li className="flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-fg" /> No setup required
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-fg" /> Works offline
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-fg" /> Your data stays on
                    device
                  </li>
                </motion.ul>
              </div>

              {/* Floating "one-day" glass card — the reference's featured card */}
              <motion.aside
                variants={riseVariants}
                className="glass-card relative lg:absolute lg:bottom-8 lg:right-8 mt-2 mx-6 sm:mx-10 lg:mt-0 lg:mx-0 lg:w-[300px]"
                aria-label="Today at a glance"
              >
                <div className="min-w-0">
                  <span className="glass-card__eyebrow">Today</span>
                  <p className="glass-card__title">4 sessions · 2 due</p>
                  <p className="glass-card__desc">
                    A calm overview of the day before you begin.
                  </p>
                </div>
                <button
                  onClick={onEnter}
                  className="glass-card__btn"
                  aria-label="Open today's dashboard"
                >
                  <ArrowUpRight className="w-5 h-5" />
                </button>
              </motion.aside>

              {/* Decorative detail — large faint serif numeral, not a brand color */}
              <span
                aria-hidden
                className="pointer-events-none absolute -right-4 -bottom-16 hidden lg:block font-display text-[240px] leading-none text-fg/[0.04] select-none"
              >
                S
              </span>
            </motion.div>

            {/* Stats strip beneath the panel, like the reference's big numbers */}
            <motion.ul
              initial={initial}
              animate="show"
              variants={containerVariants}
              className="grid grid-cols-3 gap-4 mt-8 sm:mt-10"
            >
              {heroStats.map((s) => (
                <motion.li
                  key={s.label}
                  variants={riseVariants}
                  className="flex flex-col gap-1"
                >
                  <span className="font-display text-2xl sm:text-3xl font-medium text-fg tabular-nums tracking-[-0.01em]">
                    {s.value}
                  </span>
                  <span className="text-xs sm:text-sm text-fg-muted">
                    {s.label}
                  </span>
                </motion.li>
              ))}
            </motion.ul>

            {/* Faded marquee strip */}
            <div className="marquee mt-10 sm:mt-12" aria-hidden>
              <div className="marquee__group">
                {[0, 1].map((copy) => (
                  <div key={copy} className="flex items-center">
                    {toolStrip.map((t) => (
                      <span
                        key={`${copy}-${t}`}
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
          </div>
        </section>

        {/* Preview ------------------------------------------------------ */}
        <section id="preview" className="py-16 sm:py-20 px-4 sm:px-6">
          <div className="max-w-5xl mx-auto">
            <motion.div
              style={{ y: previewY, scale: previewScale }}
              className="relative"
            >
              <motion.div
                initial={initial}
                animate="show"
                variants={riseVariants}
                className="surface-panel overflow-hidden !rounded-[24px]"
              >
                <div className="h-9 flex items-center gap-2 px-4 border-b border-border-default bg-bg-elevated/50">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
                  <span className="ml-3 text-xs text-fg-subtle">
                    studia — dashboard
                  </span>
                </div>
                <div className="p-4 sm:p-6 grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    {
                      label: "Today",
                      value: "4 tasks",
                      icon: CalendarDays,
                      color: "text-brand-500",
                    },
                    {
                      label: "Streak",
                      value: "5 days",
                      icon: Zap,
                      color: "text-warning",
                    },
                    {
                      label: "Progress",
                      value: "68%",
                      icon: Target,
                      color: "text-success",
                    },
                    {
                      label: "Focus",
                      value: "2h 15m",
                      icon: Timer,
                      color: "text-info",
                    },
                  ].map((stat, i) => (
                    <motion.div
                      key={stat.label}
                      initial={initial}
                      animate="show"
                      variants={riseVariants}
                      transition={{
                        delay: reducedMotion ? 0 : 0.15 + i * 0.08,
                      }}
                      className="card-base !rounded-[14px] p-3 sm:p-4"
                    >
                      <stat.icon className={`w-4 h-4 mb-2 ${stat.color}`} />
                      <p className="text-xs text-fg-muted">{stat.label}</p>
                      <p className="font-display text-lg font-medium text-fg tabular-nums mt-0.5">
                        {stat.value}
                      </p>
                    </motion.div>
                  ))}

                  <div className="col-span-2 md:col-span-3 card-base !rounded-[14px] p-4">
                    <p className="text-xs text-fg-muted mb-3">
                      Weekly study time
                    </p>
                    <div className="flex items-end gap-1.5 h-24">
                      {statBars.map((h, i) => (
                        <motion.div
                          key={i}
                          initial={reducedMotion ? false : { height: 0 }}
                          animate={{ height: `${h}%` }}
                          transition={{
                            delay: reducedMotion ? 0 : 0.3 + i * 0.07,
                            duration: 0.5,
                            ease: easeOut,
                          }}
                          className="flex-1 min-h-[4px] rounded-t-[3px] bg-ink/80"
                        />
                      ))}
                    </div>
                    <div className="flex justify-between mt-2 text-[10px] text-fg-subtle">
                      {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                        <span key={i}>{d}</span>
                      ))}
                    </div>
                  </div>

                  <div className="card-base !rounded-[14px] p-4 flex flex-col items-center justify-center">
                    <p className="text-xs text-fg-muted mb-2">Completion</p>
                    <div className="relative w-16 h-16">
                      <svg className="w-16 h-16 -rotate-90" aria-hidden>
                        <circle
                          cx="32"
                          cy="32"
                          r="28"
                          fill="none"
                          strokeWidth="6"
                          className="stroke-border-default"
                        />
                        <motion.circle
                          cx="32"
                          cy="32"
                          r="28"
                          fill="none"
                          strokeWidth="6"
                          stroke="rgb(var(--fg-default))"
                          strokeLinecap="round"
                          strokeDasharray={175.9}
                          initial={
                            reducedMotion ? false : { strokeDashoffset: 175.9 }
                          }
                          animate={{ strokeDashoffset: 175.9 - 175.9 * 0.68 }}
                          transition={{
                            delay: reducedMotion ? 0 : 0.45,
                            duration: 0.9,
                            ease: easeOut,
                          }}
                        />
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center font-display text-sm font-medium text-fg tabular-nums">
                        68%
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Features ----------------------------------------------------- */}
        <section id="features" className="py-16 sm:py-24 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="max-w-2xl mb-10 sm:mb-12">
              <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-fg leading-tight">
                Everything you need
                <br />
                <span className="text-soft font-title">to stay on track.</span>
              </h2>
              <p className="mt-4 text-fg-muted leading-relaxed max-w-[52ch]">
                A complete toolkit for academic productivity, crafted with
                intention and kept free of clutter.
              </p>
            </div>

            <motion.div
              initial={initial}
              whileInView="show"
              viewport={{ once: true, margin: "-80px" }}
              variants={containerVariants}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {features.map((f) => (
                <motion.div
                  key={f.title}
                  variants={riseVariants}
                  className="card-base p-6 group"
                >
                  <div className="w-10 h-10 rounded-[10px] bg-brand-500/10 flex items-center justify-center mb-4 group-hover:bg-brand-500/20 transition-colors">
                    <f.icon className="w-[18px] h-[18px] text-brand-500" />
                  </div>
                  <h3 className="font-display text-lg font-medium text-fg mb-1.5">
                    {f.title}
                  </h3>
                  <p className="text-sm text-fg-muted leading-relaxed">
                    {f.desc}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Workflow ----------------------------------------------------- */}
        <section
          id="workflow"
          className="py-16 sm:py-24 px-4 sm:px-6 border-y border-border-default"
        >
          <div className="max-w-5xl mx-auto">
            <div className="max-w-2xl mb-10 sm:mb-12">
              <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-fg leading-tight">
                Built for how students
                <br />
                <span className="text-soft font-title">actually work.</span>
              </h2>
            </div>

            <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8">
              {workflow.map((s, i) => (
                <motion.li
                  key={s.title}
                  initial={initial}
                  whileInView="show"
                  viewport={{ once: true, margin: "-60px" }}
                  variants={riseVariants}
                  transition={{ delay: reducedMotion ? 0 : i * 0.06 }}
                  className="flex gap-4"
                >
                  <span className="font-display text-2xl text-soft tabular-nums shrink-0 w-8">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-medium text-fg mb-1">
                      {s.title}
                    </h3>
                    <p className="text-sm text-fg-muted leading-relaxed">
                      {s.desc}
                    </p>
                  </div>
                </motion.li>
              ))}
            </ol>
          </div>
        </section>

        {/* CTA ---------------------------------------------------------- */}
        <section className="py-16 sm:py-24 px-4 sm:px-6">
          <div className="max-w-3xl mx-auto">
            <motion.div
              initial={initial}
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
              variants={riseVariants}
              className={cn(
                "surface-panel !rounded-[24px] px-6 sm:px-12 py-12 text-center",
              )}
            >
              <h2 className="font-greeting text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-fg">
                Ready to study smarter?
              </h2>
              <p className="mt-3 text-fg-muted max-w-[42ch] mx-auto leading-relaxed">
                No account needed to get started. Your planner is ready when you
                are.
              </p>
              <div className="mt-8 flex justify-center">
                <Button size="lg" onClick={onEnter}>
                  Open Studia <ArrowRight className="w-5 h-5" />
                </Button>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border-default py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-fg-muted">
          <div className="flex items-center gap-2">
            <img
              src={`${import.meta.env.BASE_URL}logo.jpg`}
              alt=""
              className="w-7 h-7 rounded-[8px] object-cover border border-border-default"
            />
            <span className="font-brand text-lg text-fg">Studia</span>
          </div>
          <p className="font-titles">Crafted for students who plan to succeed.</p>
        </div>
      </footer>
    </div>
  );
}
