"use client";

import DashboardLayout from "../_components/DashboardLayout";
import RoleGuard from "../_components/RoleGuard";
import { gateNav } from "./nav";

export default function GateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard desks={["guard"]}>
      <DashboardLayout nav={gateNav}>{children}</DashboardLayout>
    </RoleGuard>
  );
}
