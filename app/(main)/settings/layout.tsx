"use client";

import { useAuthContext } from "@/context/auth-provider";
import type { Desk } from "@/lib/desk";
import type { NavGroup } from "../_components/AppSidebar";
import DashboardLayout from "../_components/DashboardLayout";
import RoleGuard from "../_components/RoleGuard";
import { adminNav, counsellorNav } from "../admission/nav";
import { financeNav } from "../finance/nav";
import { gateNav } from "../gate/nav";
import { receptionNav } from "../reception/nav";

const NAV: Record<Desk, NavGroup[]> = {
  admin: adminNav,
  counsellor: counsellorNav,
  guard: gateNav,
  reception: receptionNav,
  finance: financeNav,
};

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data } = useAuthContext();
  const desk = data?.user.desk;

  return (
    <RoleGuard desks={Object.keys(NAV) as Desk[]}>
      <DashboardLayout nav={desk ? NAV[desk] : []}>{children}</DashboardLayout>
    </RoleGuard>
  );
}
