"use client";

import DashboardLayout from "../_components/DashboardLayout";
import RoleGuard from "../_components/RoleGuard";
import { financeNav } from "./nav";

export default function FinanceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard desks={["finance"]}>
      <DashboardLayout nav={financeNav}>{children}</DashboardLayout>
    </RoleGuard>
  );
}
