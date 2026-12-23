import {
  CircleCheck,
  CreditCard,
  House,
  Receipt,
} from "lucide-react";
import type { NavGroup } from "../_components/AppSidebar";

export const financeNav: NavGroup[] = [
  {
    title: "Overview",
    items: [
      { title: "Home", url: "/finance", icon: House },
    ],
  },
  {
    title: "Fees",
    items: [
      { title: "Payments", url: "/finance/payments", icon: CircleCheck },
    ],
  },
  {
    title: "Set-up",
    items: [
      { title: "Fee plans", url: "/finance/fee-plans", icon: Receipt },
      { title: "Payment accounts", url: "/finance/accounts", icon: CreditCard },
    ],
  },
];
