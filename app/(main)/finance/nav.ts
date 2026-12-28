import {
  ChartColumn,
  CircleCheck,
  Coins,
  CreditCard,
  House,
  Receipt,
} from "lucide-react";
import type { FinanceSummaryType } from "@/lib/types";
import type { NavGroup } from "../_components/AppSidebar";

export const financeNav: NavGroup[] = [
  {
    title: "Overview",
    items: [
      { title: "Home", url: "/finance", icon: House },
      { title: "Analytics", url: "/finance/analytics", icon: ChartColumn },
    ],
  },
  {
    title: "Fees",
    items: [
      { title: "Payments", url: "/finance/payments", icon: CircleCheck },
      { title: "Fees to collect", url: "/finance/dues", icon: Coins },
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

export function getFinanceNavWithCounts(summary?: FinanceSummaryType) {
  const counts: Record<string, number | undefined> = {
    "/finance/payments": summary?.to_check.count,
    "/finance/dues": summary?.to_collect.count,
  };
  return financeNav.map((group) => ({
    ...group,
    items: group.items.map((item) => ({ ...item, count: counts[item.url] })),
  }));
}
