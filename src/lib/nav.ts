import {
  LayoutDashboard,
  CalendarDays,
  BookOpen,
  RefreshCw,
  CalendarRange,
  Timer,
  BarChart3,
  Target,
  Settings,
  ClipboardList,
  ListTodo,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  /** Tailwind text color class for the item's icon (active and idle states). */
  iconColor: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    iconColor: "text-brand-500",
  },
  {
    id: "schedule",
    label: "Schedule",
    icon: CalendarDays,
    iconColor: "text-info",
  },
  {
    id: "homework",
    label: "Homework",
    icon: BookOpen,
    iconColor: "text-accent-500",
  },
  { id: "todo", label: "To-Do", icon: ListTodo, iconColor: "text-success" },
  {
    id: "revision",
    label: "Revision",
    icon: RefreshCw,
    iconColor: "text-warning",
  },
  {
    id: "exams",
    label: "Exams",
    icon: ClipboardList,
    iconColor: "text-danger",
  },
  {
    id: "calendar",
    label: "Calendar",
    icon: CalendarRange,
    iconColor: "text-info",
  },
  { id: "focus", label: "Focus", icon: Timer, iconColor: "text-brand-600" },
  {
    id: "analytics",
    label: "Analytics",
    icon: BarChart3,
    iconColor: "text-accent-600",
  },
  { id: "goals", label: "Goals", icon: Target, iconColor: "text-success" },
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
    iconColor: "text-black",
  },
];
