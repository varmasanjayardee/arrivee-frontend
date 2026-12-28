import {
  Armchair,
  Building2,
  CalendarClock,
  CalendarDays,
  CalendarRange,
  ChartColumn,
  CircleCheck,
  ClipboardList,
  Coins,
  ConciergeBell,
  CreditCard,
  DoorOpen,
  FileText,
  Gauge,
  GraduationCap,
  Headset,
  House,
  ListTodo,
  Mail,
  MessageCircle,
  Palette,
  Receipt,
  Route,
  UserPlus,
  Users,
} from "lucide-react";
import type { NavCountsType } from "@/lib/types";
import type { NavGroup } from "../_components/AppSidebar";

const sharedNav: NavGroup[] = [
  {
    title: "Overview",
    items: [
      { title: "Home", url: "/admission", icon: House },
      { title: "Needs you", url: "/admission/needs", icon: ListTodo },
      {
        title: "Daily report",
        url: "/admission/daily-report",
        icon: ClipboardList,
      },
      { title: "Lead report", url: "/admission/leads/report", icon: Gauge },
    ],
  },
  {
    title: "The journey, in order",
    items: [
      { title: "Leads", url: "/admission/leads", icon: UserPlus, step: 1 },
      {
        title: "Applications",
        url: "/admission/applications",
        icon: FileText,
        step: 2,
      },
      {
        title: "Visit day",
        url: "/admission/visits",
        icon: CalendarDays,
        step: 3,
      },
      {
        title: "Joining",
        url: "/admission/joining",
        icon: CircleCheck,
        step: 4,
      },
    ],
  },
  {
    title: "People",
    items: [
      { title: "Families", url: "/admission/families", icon: Users },
      { title: "Seats", url: "/admission/seats", icon: Armchair },
    ],
  },
  {
    title: "Insight",
    items: [
      { title: "Analytics", url: "/admission/analytics", icon: ChartColumn },
      { title: "Messages to families", url: "/admission/emails", icon: Mail },
    ],
  },
];

export const counsellorNav: NavGroup[] = [
  ...sharedNav,
  {
    title: "Set-up",
    items: [
      {
        title: "Calendar and slots",
        url: "/admission/slots",
        icon: CalendarClock,
      },
    ],
  },
];

export const adminNav: NavGroup[] = [
  ...sharedNav,
  {
    title: "Journey",
    items: [
      {
        title: "Journey builder",
        url: "/admission/setup/journey",
        icon: Route,
      },
    ],
  },
  {
    title: "Your school",
    items: [
      {
        title: "Campuses and gates",
        url: "/admission/setup/campuses",
        icon: Building2,
      },
      {
        title: "Academic years",
        url: "/admission/setup/academic-years",
        icon: CalendarRange,
      },
      { title: "Grades", url: "/admission/setup/grades", icon: GraduationCap },
      {
        title: "Counsellors",
        url: "/admission/setup/counsellors",
        icon: Headset,
      },
      {
        title: "Gate guards",
        url: "/admission/setup/gate-guards",
        icon: DoorOpen,
      },
      {
        title: "Reception",
        url: "/admission/setup/reception",
        icon: ConciergeBell,
      },
      {
        title: "Finance team",
        url: "/admission/setup/finance-team",
        icon: Coins,
      },
      {
        title: "Visit slots",
        url: "/admission/setup/visit-slots",
        icon: CalendarClock,
      },
      { title: "Payments", url: "/admission/setup/payments", icon: CreditCard },
      { title: "Fees", url: "/admission/setup/fees", icon: Receipt },
      {
        title: "Branding and portal",
        url: "/admission/setup/branding",
        icon: Palette,
      },
      { title: "Emails", url: "/admission/setup/emails", icon: Mail },
      {
        title: "WhatsApp",
        url: "/admission/setup/whatsapp",
        icon: MessageCircle,
      },
    ],
  },
];

type Counts = Partial<NavCountsType> & { needs?: number };

const COUNT_KEYS: Record<string, keyof Counts> = {
  "/admission/needs": "needs",
  "/admission/leads": "leads",
  "/admission/applications": "applications",
  "/admission/visits": "visits",
  "/admission/joining": "joining",
};

export function getNavWithCounts(nav: NavGroup[], counts: Counts) {
  return nav.map((group) => ({
    ...group,
    items: group.items.map((item) => ({
      ...item,
      count: counts[COUNT_KEYS[item.url]],
    })),
  }));
}
