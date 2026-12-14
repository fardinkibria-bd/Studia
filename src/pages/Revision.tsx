import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Trash2,
  Pencil,
  RefreshCw,
  Calendar,
  TrendingUp,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useStore, uid } from "@/store/StoreContext";
import { useToast } from "@/store/ToastContext";
import { useTheme } from "@/store/ThemeContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Progress } from "@/components/ui/Progress";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/Feedback";
import { SubjectPill } from "@/components/ui/Subject";
import { PageHeader } from "@/components/ui/Card";
import { Segmented } from "@/components/ui/Segmented";
import { StatCard } from "@/components/ui/StatCard";
import { Checkbox } from "@/components/animate-ui/components/radix/checkbox";
import { PlayfulStrike } from "@/components/animate-ui/components/community/playful-todolist";
import { cn } from "@/lib/utils";
import {
  relativeDue,
  daysUntil,
  formatDateLong,
  getSubjectById,
  todayISO,
  completionRate,
} from "@/lib/utils";
import type { RevisionTopic } from "@/types";

export default function Revision() {
  const { data, update } = useStore();
  const { toast } = useToast();
  const { reducedMotion } = useTheme();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<RevisionTopic | null>(null);
  const [filter, setFilter] = useState<
    "all" | "upcoming" | "in_progress" | "completed" | "overdue"
  >("all");

  const filtered = useMemo(() => {
    return data.revisions
      .filter((r) => {
        if (filter === "all") return true;
        if (filter === "completed") return r.completed;
        if (filter === "in_progress") return r.inProgress && !r.completed;
        if (filter === "upcoming")
          return (
            !r.completed && !r.inProgress && daysUntil(r.scheduledDate) >= 0
          );
        if (filter === "overdue")
          return (
            !r.completed && !r.inProgress && daysUntil(r.scheduledDate) < 0
          );
        return true;
      })
      .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));
  }, [data.revisions, filter]);

  const cycleStatus = (id: string) => {
    update((d) => {
      const r = d.revisions.find((x) => x.id === id);
      if (r) {
        if (!r.completed && !r.inProgress) {
          // 1st click: mark as in progress
          r.inProgress = true;
          toast("Revision marked as in progress", "info");
        } else if (r.inProgress) {
          // 2nd click: mark as completed
          r.inProgress = false;
          r.completed = true;
          r.completedAt = todayISO();
          r.confidence = Math.min(r.confidence + 10, 100);
          toast("Revision completed", "success");
        } else {
          // Completed → back to not started
          r.completed = false;
          r.completedAt = undefined;
          toast("Revision marked as not started", "info");
        }
      }
    });
  };

  const updateConfidence = (id: string, delta: number) => {
    update((d) => {
      const r = d.revisions.find((x) => x.id === id);
      if (r) r.confidence = Math.min(Math.max(r.confidence + delta, 0), 100);
    });
  };

  const deleteRevision = (id: string) => {
    update((d) => {
      d.revisions = d.revisions.filter((r) => r.id !== id);
    });
    toast("Revision deleted", "info");
  };

  const saveRevision = (r: RevisionTopic) => {
    update((d) => {
      const idx = d.revisions.findIndex((x) => x.id === r.id);
      // Stamp a creation date for newly added topics (and backfill any older
      // topic saved before createdAt existed) so analytics can attribute the
      // item to the day it was actually added.
      if (!r.createdAt) r.createdAt = todayISO();
      if (idx >= 0) d.revisions[idx] = r;
      else d.revisions.push(r);
    });
    toast(editing ? "Revision updated" : "Revision added", "success");
    setModalOpen(false);
    setEditing(null);
  };

  const openAdd = () => {
    setEditing({
      id: uid(),
      title: "",
      subjectId: data.subjects[0]?.id ?? null,
      scheduledDate: todayISO(),
      confidence: 50,
      completed: false,
      createdAt: todayISO(),
    });
    setModalOpen(true);
  };

  const completion = completionRate(data.revisions);
  const inProgress = data.revisions.filter(
    (r) => r.inProgress && !r.completed,
  ).length;
  const upcoming = data.revisions.filter(
    (r) => !r.completed && !r.inProgress && daysUntil(r.scheduledDate) >= 0,
  ).length;
  const overdue = data.revisions.filter(
    (r) => !r.completed && !r.inProgress && daysUntil(r.scheduledDate) < 0,
  ).length;

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-7xl mx-auto">
      <PageHeader
        title="Revision"
        description="Schedule topics and track your confidence."
        actions={
          <Button onClick={openAdd}>
            <Plus className="w-4 h-4" /> Add topic
          </Button>
        }
      />

      {/* Two-column layout: Main content LEFT, Summary rail RIGHT */}
      <div className="flex flex-col md:flex-row items-start gap-4 lg:gap-6">
        {/* Main Revision Container */}
        <div className="w-full md:flex-1 min-w-0 space-y-4 lg:space-y-6">
          {/* Progress bar */}
          <Card>
            <div className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-brand-500" />
                  <span className="text-fg font-medium">
                    Overall revision progress
                  </span>
                </div>
                <span className="font-display text-sm font-medium text-fg tabular-nums">
                  {completion}%
                </span>
              </div>
              <Progress value={completion} size="lg" />
            </div>
          </Card>

          {/* Filters */}
          <div className="overflow-x-auto pb-1">
            <Segmented
              ariaLabel="Revision filter"
              value={filter}
              onChange={(v) =>
                setFilter(
                  v as
                    | "all"
                    | "upcoming"
                    | "in_progress"
                    | "completed"
                    | "overdue",
                )
              }
              options={[
                { value: "all", label: "All" },
                { value: "upcoming", label: "Upcoming" },
                { value: "in_progress", label: "In progress" },
                { value: "overdue", label: "Overdue" },
                { value: "completed", label: "Completed" },
              ]}
            />
          </div>

          {/* Timeline */}
          <Card>
            <div className="p-5">
              {filtered.length === 0 ? (
                <EmptyState
                  icon={<RefreshCw className="w-7 h-7" />}
                  title="No revision topics"
                  description="Start your first revision session by adding a topic to review."
                  action={
                    <Button onClick={openAdd}>
                      <Plus className="w-4 h-4" /> Add topic
                    </Button>
                  }
                />
              ) : (
                <div className="relative">
                  {/* Timeline line */}
                  <div className="absolute left-4 top-0 bottom-0 w-px bg-border-default" />

                  <div className="space-y-4">
                    {filtered.map((r, i) => {
                      const subject = getSubjectById(
                        data.subjects,
                        r.subjectId,
                      );
                      const days = daysUntil(r.scheduledDate);
                      const isOverdue = !r.completed && days < 0;
                      return (
                        <motion.div
                          key={r.id}
                          initial={
                            reducedMotion ? false : { opacity: 0, x: -10 }
                          }
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: reducedMotion ? 0 : i * 0.04 }}
                          className="relative pl-12"
                        >
                          {/* Timeline dot */}
                          <div
                            className="absolute left-2.5 top-3 w-3 h-3 rounded-full border-2 border-bg-elevated"
                            style={{
                              backgroundColor: r.completed
                                ? "rgb(var(--success))"
                                : isOverdue
                                  ? "rgb(var(--danger))"
                                  : (subject?.color ??
                                    "rgb(var(--fg-default))"),
                            }}
                          />

                          <div
                            className={cn(
                              "group p-4 rounded-[12px] border transition-colors",
                              r.completed
                                ? "border-border-default opacity-70"
                                : r.inProgress
                                  ? "bg-info/5 border-info/30"
                                  : "border-border-default hover:border-border-strong",
                            )}
                          >
                            <div className="flex items-start gap-3">
                              <Checkbox
                                id={`revision-${r.id}`}
                                variant="success"
                                checked={
                                  r.completed
                                    ? true
                                    : r.inProgress
                                      ? "indeterminate"
                                      : false
                                }
                                onCheckedChange={() => cycleStatus(r.id)}
                                className="mt-0.5 shrink-0 text-white"
                                aria-label={
                                  r.completed
                                    ? `Mark "${r.title}" as not started`
                                    : `Mark "${r.title}" as completed`
                                }
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <PlayfulStrike
                                    checked={r.completed}
                                    htmlFor={`revision-${r.id}`}
                                    className="flex-1 min-w-0"
                                    textClassName={cn(
                                      "text-sm font-medium",
                                      r.completed
                                        ? "text-fg-muted"
                                        : r.inProgress
                                          ? "text-fg"
                                          : "text-fg",
                                    )}
                                  >
                                    {r.title}
                                  </PlayfulStrike>
                                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0">
                                    <button
                                      type="button"
                                      aria-label={`Edit ${r.title}`}
                                      onClick={() => {
                                        setEditing({ ...r });
                                        setModalOpen(true);
                                      }}
                                      className="p-1.5 rounded-[7px] text-brand-500 hover:text-fg hover:bg-brand-500/85 transition-colors"
                                    >
                                      <Pencil className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      aria-label={`Delete ${r.title}`}
                                      onClick={() => deleteRevision(r.id)}
                                      className="p-1.5 rounded-[7px] text-warning hover:text-danger hover:bg-danger/10 transition-colors"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                                  <SubjectPill
                                    subject={subject}
                                    className="text-xs"
                                  />
                                  <span className="flex items-center gap-1 text-xs text-fg-subtle">
                                    <Calendar className="w-3 h-3" />{" "}
                                    {formatDateLong(r.scheduledDate)}
                                  </span>
                                  {!r.completed && r.inProgress && (
                                    <Badge variant="info">In Progress</Badge>
                                  )}
                                  {!r.completed && !r.inProgress && (
                                    <Badge
                                      variant={
                                        isOverdue
                                          ? "danger"
                                          : days <= 1
                                            ? "warning"
                                            : "default"
                                      }
                                    >
                                      {relativeDue(r.scheduledDate)}
                                    </Badge>
                                  )}
                                </div>

                                {/* Confidence slider */}
                                <div className="mt-3">
                                  <div className="flex items-center justify-between mb-1.5">
                                    <span className="text-xs text-fg-muted">
                                      Confidence
                                    </span>
                                    <span
                                      className={`text-xs font-medium ${r.confidence >= 80 ? "text-success" : r.confidence >= 50 ? "text-warning" : "text-danger"}`}
                                    >
                                      {r.confidence}%
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <button
                                      onClick={() => updateConfidence(r.id, -5)}
                                      aria-label="Lower confidence"
                                      className="w-7 h-7 rounded-[7px] border border-border-default text-fg-muted hover:text-fg hover:border-border-strong text-sm font-medium shrink-0 transition-colors"
                                    >
                                      –
                                    </button>
                                    <Progress
                                      value={r.confidence}
                                      size="sm"
                                      color={
                                        r.confidence >= 80
                                          ? "bg-success"
                                          : r.confidence >= 50
                                            ? "bg-warning"
                                            : "bg-danger"
                                      }
                                    />
                                    <button
                                      onClick={() => updateConfidence(r.id, 5)}
                                      aria-label="Raise confidence"
                                      className="w-7 h-7 rounded-[7px] border border-border-default text-fg-muted hover:text-fg hover:border-border-strong text-sm font-medium shrink-0 transition-colors"
                                    >
                                      +
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Summary Cards Rail */}
        <div className="w-full md:w-56 lg:w-64 xl:w-72 shrink-0 flex flex-col gap-3">
          {[
            {
              label: "Total topics",
              value: data.revisions.length,
              icon: RefreshCw,
              tone: "brand" as const,
            },
            {
              label: "Completed",
              value: data.revisions.filter((r) => r.completed).length,
              icon: CheckCircle2,
              tone: "success" as const,
            },
            {
              label: "In progress",
              value: inProgress,
              icon: Loader2,
              tone: "warning" as const,
            },
            {
              label: "Upcoming",
              value: upcoming,
              icon: Calendar,
              tone: "info" as const,
            },
            {
              label: "Overdue",
              value: overdue,
              icon: AlertCircle,
              tone: "danger" as const,
            },
          ].map((s) => (
            <StatCard
              key={s.label}
              label={s.label}
              value={s.value}
              icon={s.icon}
              tone={s.tone}
            />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {modalOpen && editing && (
          <RevisionModal
            revision={editing}
            subjects={data.subjects}
            onClose={() => {
              setModalOpen(false);
              setEditing(null);
            }}
            onSave={saveRevision}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function RevisionModal({
  revision,
  subjects,
  onClose,
  onSave,
}: {
  revision: RevisionTopic;
  subjects: { id: string; name: string }[];
  onClose: () => void;
  onSave: (r: RevisionTopic) => void;
}) {
  const [form, setForm] = useState<RevisionTopic>(revision);
  const error = !form.title.trim() ? "Title is required" : null;

  return (
    <Modal
      open
      onClose={onClose}
      onSave={() => !error && onSave(form)}
      title={revision.title ? "Edit Topic" : "New Revision Topic"}
      description="Schedule a topic to review."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={() => !error && onSave(form)} disabled={!!error}>
            Save
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Input
          label="Topic"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="e.g. Integration by Parts"
        />
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Subject"
            value={form.subjectId ?? ""}
            onChange={(e) =>
              setForm({ ...form, subjectId: e.target.value || null })
            }
          >
            <option value="">No subject</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
          <Input
            label="Schedule date"
            type="date"
            value={form.scheduledDate}
            onChange={(e) =>
              setForm({ ...form, scheduledDate: e.target.value })
            }
          />
        </div>
        <div>
          <div className="flex justify-between mb-2">
            <label className="text-sm font-medium text-bg-surface dark:text-fg-muted">
              Confidence level
            </label>
            <span className="text-sm font-medium">{form.confidence}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={form.confidence}
            onChange={(e) =>
              setForm({ ...form, confidence: Number(e.target.value) })
            }
            className="w-full accent-ink"
          />
        </div>
        <Textarea
          label="Notes (optional)"
          value={form.notes ?? ""}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          rows={2}
        />
        {error && <p className="text-xs text-danger">{error}</p>}
      </div>
    </Modal>
  );
}
