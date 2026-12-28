"use client";

import { useFinanceSummary } from "@/hooks/use-finance-summary";
import DashboardLayout from "../_components/DashboardLayout";
import RoleGuard from "../_components/RoleGuard";
import { getFinanceNavWithCounts } from "./nav";

function FinanceDashboard({ children }: { children: React.ReactNode }) {
  const { data } = useFinanceSummary();

  return (
    <DashboardLayout nav={getFinanceNavWithCounts(data)}>
      {children}
    </DashboardLayout>
  );
}

export default function FinanceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard desks={["finance"]}>
      <FinanceDashboard>{children}</FinanceDashboard>
    </RoleGuard>
  );
}
