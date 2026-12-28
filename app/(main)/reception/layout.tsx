"use client";

import { useOnCampusVisits, usePendingVisits } from "@/hooks/use-visitor-desk";
import DashboardLayout from "../_components/DashboardLayout";
import RoleGuard from "../_components/RoleGuard";
import { getReceptionNavWithCounts } from "./nav";

function ReceptionDashboard({ children }: { children: React.ReactNode }) {
  const { data: pending } = usePendingVisits();
  const { data: onCampus } = useOnCampusVisits();

  return (
    <DashboardLayout
      nav={getReceptionNavWithCounts(pending?.length, onCampus?.length)}
    >
      {children}
    </DashboardLayout>
  );
}

export default function ReceptionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard desks={["reception"]}>
      <ReceptionDashboard>{children}</ReceptionDashboard>
    </RoleGuard>
  );
}
