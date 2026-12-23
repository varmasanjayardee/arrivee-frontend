"use client";

import DashboardLayout from "../_components/DashboardLayout";
import RoleGuard from "../_components/RoleGuard";
import { receptionNav } from "./nav";

export default function ReceptionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard desks={["reception"]}>
      <DashboardLayout nav={receptionNav}>{children}</DashboardLayout>
    </RoleGuard>
  );
}
