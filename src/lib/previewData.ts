import type { AppData } from "@/types";
import { SUBJECT_COLORS } from "@/data/seed";
import { getTodayDayIndex, toLocalISO, todayISO } from "@/lib/utils";

/**
 * Read-only sample dataset for the landing-page miniature app previews.
 *
 * First-time visitors have an empty store, which would make every preview an
 * empty-state screen. The previews therefore mount the *real* page components
 * against this dataset instead — delivered through StoreProvider's `dataOverride`
 * prop, so it never touches localStorage, the live store or the user's data.
 *
 * The dates are generated relative to "today" so the dashboard, homework list,
 * revisions and streak read as a plausible day no matter when the page is viewed.
 */

function offset(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toLocalISO(d);
}

function pick<T>(list: T[], i: number): T {
  return list[((i % list.length) + list.length) % list.length];
}

function build(): AppData {
  const today = todayISO();
  const dayIndex = getTodayDayIndex();

  const subjects = [
    "Mathematics",
    "Physics",
    "English Literature",
    "History",
    "Computer Science",
  ].map((name, i) => ({
    id: `pv-subject-${i + 1}`,
    name,
    color: pick(SUBJECT_COLORS, i * 2),
  }));

  const routines = [
    {
      title: "Calculus revision",
      subjectId: subjects[0].id,
      start: "09:00",
      end: "10:30",
    },
    {
      title: "Physics lab report",
      subjectId: subjects[1].id,
      start: "11:00",
      end: "12:00",
    },
    { title: "Lunch break", subjectId: null, start: "12:00", end: "12:45" },
    {
      title: "Essay outline",
      subjectId: subjects[2].id,
      start: "14:00",
      end: "15:00",
    },
    {
      title: "Data structures practice",
      subjectId: subjects[4].id,
      start: "16:00",
      end: "17:00",
    },
  ].map((r, i) => ({
    id: `pv-routine-${i + 1}`,
    title: r.title,
    subjectId: r.subjectId,
    startTime: r.start,
    endTime: r.end,
    day: dayIndex,
    isBreak: r.subjectId === null,
    completed: i === 1,
    order: i,
    isStatic: false,
    lastUpdatedDate: today,
  }));

  const homeworkList = [
    ["Problem set 6 — integrals", 0, 0, "high", "in_progress"],
    ["Lab report: pendulum", 1, 1, "high", "not_started"],
    ["Essay outline — modernism", 2, 2, "medium", "in_progress"],
    ["Reading chapter 4", 0, 3, "low", "completed"],
    ["Binary trees worksheet", 4, 4, "medium", "not_started"],
    ["Poetry analysis paragraph", 2, 6, "low", "not_started"],
  ].map(([title, subject, due, priority, status], i) => ({
    id: `pv-homework-${i + 1}`,
    title: title as string,
    subjectId: subjects[subject as number].id,
    description: "Preview sample coursework.",
    dueDate: offset(due as number),
    priority: priority as "low" | "medium" | "high",
    status: status as "not_started" | "in_progress" | "completed",
    createdAt: offset(-4),
    completedAt: status === "completed" ? offset(-1) : undefined,
  }));

  const todos = [
    ["Finish calculus problem set", 0, "high", false],
    ["Read chapter 4 — Biology", 1, "medium", false],
    ["Email supervisor about essay", 2, "low", false],
    ["Prepare flashcards: French verbs", 3, "medium", false],
    ["Book library study room", 3, "low", true],
    ["Review lecture notes", 4, "medium", false],
    ["Submit scholarship form", -1, "high", false],
  ].map(([title, due, priority, completed], i) => ({
    id: `pv-todo-${i + 1}`,
    title: title as string,
    description: "Preview sample task.",
    dueDate: offset(due as number),
    priority: priority as "low" | "medium" | "high",
    completed: completed as boolean,
    createdAt: offset(-2),
    completedAt: completed ? offset(-1) : undefined,
  }));

  const revisions = [
    ["Integration by parts", 0, -1, 55, false],
    ["Newton's laws", 1, 0, 70, false],
    ["T.S. Eliot — context", 2, 1, 40, false],
    ["Normalisation up to 3NF", 4, 2, 80, false],
    ["Trigonometric identities", 0, 3, 90, false],
    ["Cold War timeline", 3, -2, 65, true],
  ].map(([title, subject, when, confidence, completed], i) => ({
    id: `pv-revision-${i + 1}`,
    title: title as string,
    subjectId: subjects[subject as number].id,
    scheduledDate: offset(when as number),
    confidence: confidence as number,
    completed: completed as boolean,
    createdAt: offset(-6),
  }));

  const exams = [
    ["Physics", 1, 4, "Hall B"],
    ["American Literature", 2, 9, "Room 12"],
    ["Mathematics", 0, 12, "Hall A"],
  ].map(([title, subject, when, location], i) => ({
    id: `pv-exam-${i + 1}`,
    title: title as string,
    subjectId: subjects[subject as number].id,
    date: offset(when as number),
    time: "09:00",
    location: location as string,
    completed: false,
  }));

  // Three weeks of focus sessions so the weekly activity chart, the analytics
  // series and the streak all read as real usage rather than one day of data.
  const sessions = Array.from({ length: 21 }, (_, i) => {
    const age = 20 - i; // 20 days ago … today
    return {
      id: `pv-session-${i + 1}`,
      subjectId: subjects[i % subjects.length].id,
      date: offset(-age),
      duration: [40, 65, 50, 85, 30, 75, 55][i % 7],
      type: "focus" as const,
    };
  }).filter((_, i) => i % 7 !== 5);

  const goals = [
    ["Study 20 hours this week", 20, 14.5, "hours", "study_time", false],
    ["Finish 6 homework tasks", 6, 4, "tasks", "homework", false],
    ["Maintain a 14-day streak", 14, 12, "days", "streak", false],
    ["Revise 10 topics", 10, 10, "topics", "revision", true],
  ].map(([title, target, current, unit, category, completed], i) => ({
    id: `pv-goal-${i + 1}`,
    title: title as string,
    description: "Preview sample goal.",
    target: target as number,
    current: current as number,
    unit: unit as string,
    deadline: offset(7),
    category: category as
      | "study_time"
      | "homework"
      | "revision"
      | "streak"
      | "custom",
    completed: completed as boolean,
    createdAt: offset(-7),
  }));

  const achievements = [
    ["First session", "Completed your first focus session.", "timer", true],
    ["Week warrior", "Studied every day for a week.", "flame", true],
    ["Deep focus", "Focused for 90 minutes straight.", "brain", true],
    ["Assignment ace", "Finished ten homework tasks.", "book", false],
  ].map(([title, description, icon, unlocked], i) => ({
    id: `pv-achievement-${i + 1}`,
    title: title as string,
    description: description as string,
    icon: icon as string,
    unlocked: unlocked as boolean,
    unlockedAt: unlocked ? offset(-3) : undefined,
  }));

  const calendarEvents = [
    ["Study group — Calculus", 1, "15:00", 0],
    ["Project presentation", 3, "10:00", 4],
    ["Mentor meeting", 5, "13:30", null],
  ].map(([title, when, time, subject], i) => ({
    id: `pv-event-${i + 1}`,
    title: title as string,
    date: offset(when as number),
    time: time as string,
    subjectId: subject === null ? null : subjects[subject as number].id,
    location: "Campus",
  }));

  return {
    subjects,
    routines,
    homework: homeworkList,
    todos,
    revisions,
    exams,
    sessions,
    goals,
    achievements,
    calendarEvents,
    settings: {
      theme: "light",
      reducedMotion: false,
      weeklyGoalHours: 20,
      pomodoroFocus: 25,
      pomodoroBreak: 5,
    },
    streak: { count: 12, lastStudyDate: offset(-1) },
  };
}

/** Build the sample dataset once; shared by every preview mount. */
export const PREVIEW_DATA: AppData = build();
