import {
  ChartColumn,
  CircleCheck,
  ClipboardList,
  Clock,
  FileText,
  House,
  Package,
  QrCode,
  ShieldAlert,
  UserPlus,
  Users,
} from "lucide-react";
import type { NavGroup } from "../_components/AppSidebar";

export const receptionNav: NavGroup[] = [
  {
    title: "Today",
    items: [
      { title: "Home", url: "/reception", icon: House },
      { title: "Approvals", url: "/reception/approvals", icon: CircleCheck },
      { title: "On campus now", url: "/reception/on-campus", icon: Users },
      { title: "Close the day", url: "/reception/close-day", icon: Clock },
    ],
  },
  {
    title: "Visitors",
    items: [
      { title: "Add a visitor", url: "/reception/add", icon: UserPlus },
      { title: "Admission enquiry", url: "/reception/enquiry", icon: FileText },
      { title: "Scan a pass", url: "/reception/scan", icon: QrCode },
      { title: "Visitor log", url: "/reception/visitors", icon: ClipboardList },
    ],
  },
  {
    title: "The desk",
    items: [
      { title: "Deliveries", url: "/reception/deliveries", icon: Package },
      { title: "Watch list", url: "/reception/watchlist", icon: ShieldAlert },
      { title: "Analytics", url: "/reception/analytics", icon: ChartColumn },
    ],
  },
];

export function getReceptionNavWithCounts(pending?: number, onCampus?: number) {
  const counts: Record<string, number | undefined> = {
    "/reception/approvals": pending,
    "/reception/on-campus": onCampus,
  };
  return receptionNav.map((group) => ({
    ...group,
    items: group.items.map((item) => ({ ...item, count: counts[item.url] })),
  }));
}
