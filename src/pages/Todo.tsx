import { useState, useMemo } from "react";
import { AnimatePresence } from "framer-motion";
import {
  Plus,
  Search,
  Trash2,
  Pencil,
  ListTodo,
  CheckCircle2,
  CircleDashed,
  Percent,
} from "lucide-react";
import { useStore, uid } from "@/store/StoreContext";
import { useToast } from "@/store/ToastContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/Feedback";
import { PageHeader } from "@/components/ui/Card";
import { Segmented } from "@/components/ui/Segmented";
import { StatCard, type StatTone } from "@/components/ui/StatCard";
import {
  PlayfulTodolist,
  type PlayfulTodolistItem,
} from "@/components/animate-ui/components/community/playful-todolist";
import { relativeDue, daysUntil, priorityRank, todayISO } from "@/lib/utils";
import type { Todo, Priority } from "@/types";

export default function Todo() {
  const { data, update, readOnly } = useStore();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"due" | "priority" | "title">("due");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Todo | null>(null);

  const filtered = useMemo(() => {
    let list = data.todos.filter((t) => {
      if (
        search &&
        !t.title.toLowerCase().includes(search.toLowerCase()) &&
        !t.description.toLowerCase().includes(search.toLowerCase())
      )
        return false;
      if (statusFilter === "pending" && t.completed) return false;
      if (statusFilter === "completed" && !t.completed) return false;
      if (priorityFilter !== "all" && t.priority !== priorityFilter)
        return false;
      return true;
    });
    list = list.sort((a, b) => {
      if (sortBy === "due") return a.dueDate.localeCompare(b.dueDate);
      if (sortBy === "priority")
        return priorityRank(a.priority) - priorityRank(b.priority);
      return a.title.localeCompare(b.title);
    });
    return list;
  }, [data.todos, search, statusFilter, priorityFilter, sortBy]);

  const toggleTodo = (id: string) => {
    update((d) => {
      const t = d.todos.find((x) => x.id === id);
      if (t) {
        t.completed = !t.completed;
        t.completedAt = t.completed ? todayISO() : undefined;
        toast(
          t.completed ? "Task completed" : "Task reopened",
          t.completed ? "success" : "info",
        );
      }
    });
  };

  const deleteTodo = (id: string) => {
    update((d) => {
      d.todos = d.todos.filter((t) => t.id !== id);
    });
    toast("Task deleted", "info");
  };

  const saveTodo = (t: Todo) => {
    update((d) => {
      const idx = d.todos.findIndex((x) => x.id === t.id);
      if (idx >= 0) d.todos[idx] = t;
      else d.todos.push(t);
    });
    toast(editing ? "Task updated" : "Task added", "success");
    setModalOpen(false);
    setEditing(null);
  };

  const openAdd = () => {
    setEditing({
      id: uid(),
      title: "",
      description: "",
      dueDate: todayISO(),
      priority: "medium",
      completed: false,
      createdAt: todayISO(),
    });
    setModalOpen(true);
  };

  const counts = {
    all: data.todos.length,
    pending: data.todos.filter((t) => !t.completed).length,
    completed: data.todos.filter((t) => t.completed).length,
  };
  const completionRate = counts.all
    ? Math.round((counts.completed / counts.all) * 100)
    : 0;

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-7xl mx-auto">
      <PageHeader
        title="To-do list"
        description="Keep track of your daily tasks and get things done."
        actions={
          <Button onClick={() => !readOnly && openAdd()}>
            <Plus className="w-4 h-4" /> Add task
          </Button>
        }
      />

      {/* Two-column layout: Main content LEFT, Summary rail RIGHT */}
      <div className="flex flex-col md:flex-row items-start gap-4 lg:gap-6">
        {/* Main To-do Container */}
        <div className="w-full md:flex-1 min-w-0 space-y-4 lg:space-y-6">
          {/* Filters - sticky */}
          <div className="sticky top-0 z-10 -mx-4 px-4 lg:mx-0 lg:px-0 lg:static pb-2 lg:pb-0 bg-bg-base dark:bg-bg-base/95 backdrop-blur-sm lg:backdrop-blur-none">
            <Card>
              <div className="p-4 flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-fg-subtle pointer-events-none" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => !readOnly && setSearch(e.target.value)}
                      placeholder="Search tasks"
                      className="w-full h-11 pl-10 pr-3 rounded-[10px] border border-border-default bg-bg-elevated text-sm text-fg placeholder:text-fg-subtle hover:border-border-strong focus:border-fg focus-visible:outline-none transition-colors"
                    />
                  </div>
                  <Select
                    value={sortBy}
                    onChange={(e) =>
                      !readOnly && setSortBy(e.target.value as "due" | "priority" | "title")
                    }
                    className="sm:w-44"
                  >
                    <option value="due">Sort: Due date</option>
                    <option value="priority">Sort: Priority</option>
                    <option value="title">Sort: Title</option>
                  </Select>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Segmented
                    ariaLabel="Task status filter"
                    value={statusFilter}
                    onChange={(v) => !readOnly && setStatusFilter(v)}
                    options={(["all", "pending", "completed"] as const).map(
                      (s) => ({
                        value: s,
                        label:
                          s === "all"
                            ? "All"
                            : s.charAt(0).toUpperCase() + s.slice(1),
                      }),
                    )}
                  />
                  <div
                    className="w-px h-6 bg-border-default self-center"
                    aria-hidden
                  />
                  <Select
                    value={priorityFilter}
                    onChange={(e) => !readOnly && setPriorityFilter(e.target.value)}
                    className="h-8 w-auto text-xs py-1 pb-1"
                  >
                    <option value="all">All priorities</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </Select>
                </div>
              </div>
            </Card>
          </div>

          {/* List */}
          <Card>
            <div className="p-5">
              {filtered.length === 0 ? (
                <EmptyState
                  icon={<ListTodo className="w-7 h-7" />}
                  title={
                    data.todos.length === 0
                      ? "No tasks yet"
                      : "No matches found"
                  }
                  description={
                    data.todos.length === 0
                      ? "Add your first task to start checking things off."
                      : "Try adjusting your filters or search."
                  }
                  action={
                    data.todos.length === 0 ? (
                      <Button onClick={() => !readOnly && openAdd()}>
                        <Plus className="w-4 h-4" /> Add task
                      </Button>
                    ) : undefined
                  }
                />
              ) : (
                <PlayfulTodolist
                  items={filtered.map((t): PlayfulTodolistItem => {
                    const due = daysUntil(t.dueDate);
                    const overdue = due < 0 && !t.completed;
                    return {
                      id: t.id,
                      label: t.title,
                      checked: t.completed,
                      variant: "success",
                      description: t.description ? (
                        <p className="text-xs text-fg-muted line-clamp-2">
                          {t.description}
                        </p>
                      ) : undefined,
                      meta: (
                        <>
                          <Badge
                            variant={
                              t.priority === "high"
                                ? "danger"
                                : t.priority === "medium"
                                  ? "warning"
                                  : "success"
                            }
                            className="capitalize"
                          >
                            {t.priority}
                          </Badge>
                          <Badge variant={t.completed ? "success" : "info"}>
                            {t.completed ? "Completed" : "Pending"}
                          </Badge>
                          <span
                            className={`text-xs font-medium ${overdue ? "text-danger" : due <= 1 && !t.completed ? "text-warning" : "text-fg-subtle"}`}
                          >
                            {relativeDue(t.dueDate)}
                          </span>
                        </>
                      ),
                      actions: (
                        <>
                          <button
                            onClick={() => {
                              if (readOnly) return;
                              setEditing({ ...t });
                              setModalOpen(true);
                            }}
                            aria-label={`Edit ${t.title}`}
                            className="p-1.5 rounded-[7px] text-brand-500 hover:text-fg hover:bg-brand-500/85 transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => !readOnly && deleteTodo(t.id)}
                            aria-label={`Delete ${t.title}`}
                            className="p-1.5 rounded-[7px] text-warning hover:text-danger hover:bg-danger/10 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ),
                    };
                  })}
                  onCheckedChange={(id) => !readOnly && toggleTodo(id)}
                />
              )}
            </div>
          </Card>
        </div>

        {/* Summary Cards Rail */}
        <div className="w-full md:w-56 lg:w-64 xl:w-72 shrink-0 flex flex-col gap-3">
          {[
            {
              label: "Total",
              value: counts.all,
              icon: ListTodo,
              tone: "warning",
            },
            {
              label: "Pending",
              value: counts.pending,
              icon: CircleDashed,
              tone: "brand",
            },
            {
              label: "Completed",
              value: counts.completed,
              icon: CheckCircle2,
              tone: "success",
            },
            {
              label: "Completion",
              value: `${completionRate}%`,
              icon: Percent,
              tone: "brand",
            },
          ].map((s) => (
            <StatCard
              key={s.label}
              label={s.label}
              value={s.value}
              icon={s.icon}
              tone={s.tone as StatTone}
            />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {modalOpen && editing && (
          <TodoModal
            todo={editing}
            onClose={() => {
              setModalOpen(false);
              setEditing(null);
            }}
            onSave={(todo) => !readOnly && saveTodo(todo)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function TodoModal({
  todo,
  onClose,
  onSave,
}: {
  todo: Todo;
  onClose: () => void;
  onSave: (t: Todo) => void;
}) {
  const [form, setForm] = useState<Todo>(todo);
  const error = !form.title.trim() ? "Title is required" : null;

  return (
    <Modal
      open
      onClose={onClose}
      onSave={() => !error && onSave(form)}
      title={todo.title ? "Edit Task" : "New Task"}
      description="Add something to your to-do list."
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
          label="Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="e.g. Review chapter 4 notes"
        />
        <Textarea
          label="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="What needs to be done?"
          rows={3}
        />
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Due date"
            type="date"
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
          />
          <Select
            label="Priority"
            value={form.priority}
            onChange={(e) =>
              setForm({ ...form, priority: e.target.value as Priority })
            }
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </Select>
        </div>
        {error && <p className="text-xs text-danger">{error}</p>}
      </div>
    </Modal>
  );
}
