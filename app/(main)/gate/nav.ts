import {
  House,
  QrCode,
  UserPlus,
  Users,
} from "lucide-react";
import type { NavGroup } from "../_components/AppSidebar";

export const gateNav: NavGroup[] = [
  {
    title: "Gate",
    items: [
      { title: "Today", url: "/gate", icon: House },
      { title: "Scan a pass", url: "/gate/scan", icon: QrCode },
      { title: "Add a visitor", url: "/gate/add", icon: UserPlus },
      { title: "Visitors", url: "/gate/visitors", icon: Users },
    ],
  },
];
