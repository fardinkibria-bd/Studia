import { motion } from "framer-motion";
import {
  CalendarDays,
  Zap,
  Target,
  Timer,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useStore } from "@/store/StoreContext";
import { useTheme } from "@/store/ThemeContext";
import { Card } from "@/components/ui/Card";
import { Progress } from "@/components/ui/Progress";
import { Badge } from "@/components/ui/Badge";
import { SubjectPill } from "@/components/ui/Subject";
import { EmptyState } from "@/components/ui/Feedback";
import { StatCard } from "@/components/ui/StatCard";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/animate-ui/components/radix/checkbox";
import { PlayfulStrike } from "@/components/animate-ui/components/community/playful-todolist";
import {
  getTodayRoutine,
  getUpcomingHomework,
  completionRate,
  relativeDue,
  formatTime,
  durationLabel,
  daysUntil,
  getSubjectById,
  activeStreak,
} from "@/lib/utils";

interface DashboardProps {
  onNavigate?: (page: string) => void;
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const { data, update } = useStore();
  const { reducedMotion } = useTheme();
  const subjects = data.subjects;

  const toggleTodo = (id: string) => {
    update((d) => {
      const t = d.todos.find((x) => x.id === id);
      if (t) t.completed = !t.completed;
    });
  };

  const todayRoutine = getTodayRoutine(data.routines);
  const upcoming = getUpcomingHomework(data.homework, 5);
  const upcomingExams = data.exams
    .filter((e) => daysUntil(e.date) >= 0)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);
  const todayRevisions = data.revisions
    .filter((r) => !r.completed && daysUntil(r.scheduledDate) <= 1)
    .slice(0, 4);

  const homeworkRate = completionRate(data.homework);
  const revisionRate = completionRate(data.revisions);
  const overallProgress = Math.round((homeworkRate + revisionRate) / 2);

  const weekSessions = data.sessions.filter(
    (s) => daysUntil(s.date) >= -6 && daysUntil(s.date) <= 0,
  );
  const weekMinutes = weekSessions.reduce((sum, s) => sum + s.duration, 0);
  const weekHours = (weekMinutes / 60).toFixed(1);

  const stats = [
    {
      label: "Today's tasks",
      value: `${todayRoutine.filter((r) => !r.completed).length} pending`,
      icon: CalendarDays,
      tone: "brand",
    },
    {
      label: "Study streak",
      value: `${activeStreak(data.streak)} days`,
      icon: Zap,
      tone: "warning",
    },
    {
      label: "This week",
      value: `${weekHours}h`,
      icon: Timer,
      tone: "info",
    },
    {
      label: "Progress",
      value: `${overallProgress}%`,
      icon: TrendingUp,
      tone: "success",
    },
  ] as const;

  const toggleRoutine = (id: string) => {
    update((d) => {
      const r = d.routines.find((x) => x.id === id);
      if (r) r.completed = !r.completed;
    });
  };

  const goTo = (page: string) => onNavigate?.(page);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl lg:text-4xl font-medium tracking-tight text-fg">
            {greeting}
          </h2>
          <p className="text-fg-muted text-sm mt-1.5">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
        <Button size="md" onClick={() => goTo("focus")} className="w-fit">
          <Timer className="w-4 h-4" /> Start focus session
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        {stats.map((s, i) => (
          <StatCard
            key={s.label}
            label={s.label}
            value={s.value}
            icon={s.icon}
            tone={s.tone}
            delay={i * 0.05}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        {/* Today's Schedule */}
        <Card className="lg:col-span-2" delay={0.1}>
          <div className="px-5 py-4 border-b border-border-default flex items-center justify-between">
            <h3 className="font-display text-base font-medium text-fg">
              Today's schedule
            </h3>
            <button
              onClick={() => goTo("schedule")}
              className="link-quiet text-xs inline-flex items-center gap-1"
            >
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="p-5">
            {todayRoutine.length === 0 ? (
              <EmptyState
                icon={<CalendarDays className="w-6 h-6" />}
                title="Your schedule is clear"
                description="No routines planned for today. Enjoy the breather or add a new activity."
                action={
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => goTo("schedule")}
                  >
                    Add routine
                  </Button>
                }
              />
            ) : (
              <div className="space-y-2">
                {todayRoutine.map((item, i) => {
                  const subject = getSubjectById(subjects, item.subjectId);
                  return (
                    <motion.div
                      key={item.id}
                      initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: reducedMotion ? 0 : 0.3,
                        delay: reducedMotion ? 0 : 0.1 + i * 0.04,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className={`flex items-center gap-3 p-3 rounded-[10px] bg-bg-base border transition-colors ${
                        item.completed
                          ? "border-border-default opacity-60"
                          : "border-border-default hover:border-border-strong"
                      }`}
                    >
                      <Checkbox
                        id={`dash-routine-${item.id}`}
                        variant="success"
                        checked={item.completed}
                        onCheckedChange={() => toggleRoutine(item.id)}
                        className="mt-0.5 shrink-0 text-white"
                        aria-label={
                          item.completed
                            ? `Mark "${item.title}" as incomplete`
                            : `Mark "${item.title}" as complete`
                        }
                      />
                      <div className="flex-1 min-w-0">
                        <PlayfulStrike
                          checked={item.completed}
                          htmlFor={`dash-routine-${item.id}`}
                          textClassName="text-sm font-medium text-fg"
                        >
                          {item.title}
                        </PlayfulStrike>
                        <div className="flex items-center gap-2 mt-0.5 text-xs text-fg-muted">
                          <span>
                            {formatTime(item.startTime)} —{" "}
                            {formatTime(item.endTime)}
                          </span>
                          <span aria-hidden>·</span>
                          <span>
                            {durationLabel(item.startTime, item.endTime)}
                          </span>
                        </div>
                      </div>
                      {!item.isBreak && subject && (
                        <SubjectPill subject={subject} className="mt-0.5" />
                      )}
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </Card>

        {/* Upcoming exams */}
        <Card delay={0.25}>
          <div className="px-5 py-4 border-b border-border-default flex items-center justify-between">
            <h3 className="font-display text-base font-medium text-fg">
              Upcoming exams
            </h3>
            <button
              onClick={() => goTo("exams")}
              className="link-quiet text-xs inline-flex items-center gap-1"
            >
              View <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="p-5">
            {upcomingExams.length === 0 ? (
              <p className="text-sm text-fg-muted text-center py-4">
                No exams scheduled.
              </p>
            ) : (
              <div className="space-y-3">
                {upcomingExams.map((e, i) => {
                  const subject = getSubjectById(subjects, e.subjectId);
                  const days = daysUntil(e.date);
                  return (
                    <motion.div
                      key={e.id}
                      initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: reducedMotion ? 0 : 0.3,
                        delay: reducedMotion ? 0 : 0.25 + i * 0.05,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="flex items-center gap-3"
                    >
                      <div className="w-12 h-12 rounded-[10px] bg-bg-base border border-border-default flex flex-col items-center justify-center shrink-0">
                        <span className="font-display text-lg font-medium text-fg leading-none tabular-nums">
                          {days}
                        </span>
                        <span className="text-[10px] text-fg-subtle">
                          {days === 1 ? "day" : "days"}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-fg font-medium truncate">
                          {e.title}
                        </p>
                        <SubjectPill subject={subject} className="mt-0.5" />
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        {/* Upcoming homework */}
        <Card className="lg:col-span-2" delay={0.2}>
          <div className="px-5 py-4 border-b border-border-default flex items-center justify-between">
            <h3 className="font-display text-base font-medium text-fg">
              Upcoming homework
            </h3>
            <button
              onClick={() => goTo("homework")}
              className="link-quiet text-xs inline-flex items-center gap-1"
            >
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="p-5">
            {upcoming.length === 0 ? (
              <EmptyState
                icon={<CheckCircle2 className="w-6 h-6" />}
                title="All caught up"
                description="You have no pending homework. Great work."
              />
            ) : (
              <div className="space-y-2">
                {upcoming.map((h, i) => {
                  const subject = getSubjectById(subjects, h.subjectId);
                  const due = daysUntil(h.dueDate);
                  return (
                    <motion.div
                      key={h.id}
                      initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: reducedMotion ? 0 : 0.3,
                        delay: reducedMotion ? 0 : 0.2 + i * 0.04,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="flex items-center gap-3 p-3 rounded-[10px] bg-bg-base border border-border-default hover:border-border-strong transition-colors"
                    >
                      <div
                        className="w-1 h-9 rounded-full shrink-0"
                        style={{
                          backgroundColor:
                            subject?.color ?? "rgb(var(--fg-subtle))",
                        }}
                        aria-hidden
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-fg font-medium truncate">
                          {h.title}
                        </p>
                        <SubjectPill subject={subject} className="mt-0.5" />
                      </div>
                      <div className="text-right shrink-0">
                        <p
                          className={`text-xs font-medium ${
                            due < 0
                              ? "text-danger"
                              : due <= 1
                                ? "text-warning"
                                : "text-fg-muted"
                          }`}
                        >
                          {relativeDue(h.dueDate)}
                        </p>
                        <Badge
                          variant={
                            h.priority === "high"
                              ? "danger"
                              : h.priority === "medium"
                                ? "warning"
                                : "success"
                          }
                          className="mt-1 capitalize"
                        >
                          {h.priority}
                        </Badge>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </Card>

        {/* Revision Due */}
        <Card delay={0.3}>
          <div className="px-5 py-4 border-b border-border-default flex items-center justify-between">
            <h3 className="font-display text-base font-medium text-fg">
              Revision due
            </h3>
            <button
              onClick={() => goTo("revision")}
              className="link-quiet text-xs inline-flex items-center gap-1"
            >
              View <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="p-5">
            {todayRevisions.length === 0 ? (
              <p className="text-sm text-fg-muted text-center py-4">
                Nothing to revise today.
              </p>
            ) : (
              <div className="space-y-2">
                {todayRevisions.map((r, i) => {
                  const subject = getSubjectById(subjects, r.subjectId);
                  return (
                    <motion.div
                      key={r.id}
                      initial={reducedMotion ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{
                        duration: reducedMotion ? 0 : 0.3,
                        delay: reducedMotion ? 0 : 0.3 + i * 0.04,
                      }}
                      className="p-3 rounded-[10px] bg-bg-base border border-border-default flex items-center gap-3"
                    >
                      <AlertCircle className="w-4 h-4 text-warning shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-fg font-medium truncate">
                          {r.title}
                        </p>
                        <SubjectPill
                          subject={subject}
                          className="text-[10px]"
                        />
                      </div>
                      <span className="text-xs text-fg-muted shrink-0 tabular-nums">
                        {r.confidence}%
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Goals + To-Do strip */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
        {/* Active Goals */}
        <Card delay={0.35}>
          <div className="px-5 py-4 border-b border-border-default flex items-center justify-between">
            <h3 className="font-display text-base font-medium text-fg">
              Active goals
            </h3>
            <button
              onClick={() => goTo("goals")}
              className="link-quiet text-xs inline-flex items-center gap-1"
            >
              Manage <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="p-5">
            {data.goals.filter((g) => !g.completed).length === 0 ? (
              <EmptyState
                icon={<Target className="w-6 h-6" />}
                title="No active goals"
                description="Set your first goal to start tracking progress."
                action={
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => goTo("goals")}
                  >
                    Add a goal
                  </Button>
                }
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-bg-base p-3 rounded-[10px]">
                {data.goals
                  .filter((g) => !g.completed)
                  .slice(0, 4)
                  .map((g, i) => (
                    <motion.div
                      key={g.id}
                      initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: reducedMotion ? 0 : 0.3,
                        delay: reducedMotion ? 0 : 0.35 + i * 0.05,
                      }}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Target className="w-4 h-4 text-brand-500" />
                        <p className="text-sm text-fg font-medium truncate flex-1">
                          {g.title}
                        </p>
                      </div>
                      <Progress
                        value={(g.current / g.target) * 100}
                        size="sm"
                      />
                      <p className="text-xs text-fg-muted mt-1.5 tabular-nums">
                        {g.current} / {g.target} {g.unit}
                      </p>
                    </motion.div>
                  ))}
              </div>
            )}
          </div>
        </Card>

        {/* To-Do */}
        <Card delay={0.4}>
          <div className="px-5 py-4 border-b border-border-default flex items-center justify-between">
            <h3 className="font-display text-base font-medium text-fg">
              To-do
            </h3>
            <button
              onClick={() => goTo("todo")}
              className="link-quiet text-xs inline-flex items-center gap-1"
            >
              View <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="p-5">
            {data.todos.length === 0 ? (
              <p className="text-sm text-fg-muted text-center py-4">
                No tasks yet.
              </p>
            ) : (
              <div className="space-y-2">
                {data.todos.slice(0, 2).map((t, i) => (
                  <motion.div
                    key={t.id}
                    initial={reducedMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.3,
                      delay: reducedMotion ? 0 : 0.4 + i * 0.04,
                    }}
                    className="flex items-center gap-3 p-3 rounded-[10px] bg-bg-base border border-border-default"
                  >
                    <Checkbox
                      id={`dash-todo-${t.id}`}
                      variant="success"
                      size="sm"
                      checked={t.completed}
                      onCheckedChange={() => toggleTodo(t.id)}
                      className="shrink-0 text-white"
                      aria-label={
                        t.completed
                          ? `Mark "${t.title}" as not done`
                          : `Mark "${t.title}" as done`
                      }
                    />
                    <div className="flex-1 min-w-0">
                      <PlayfulStrike
                        checked={t.completed}
                        htmlFor={`dash-todo-${t.id}`}
                        textClassName="text-sm text-fg font-medium"
                      >
                        {t.title}
                      </PlayfulStrike>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
