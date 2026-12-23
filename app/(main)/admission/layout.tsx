"use client";

import { useAuthContext } from "@/context/auth-provider";
import DashboardLayout from "../_components/DashboardLayout";
import RoleGuard from "../_components/RoleGuard";
import { adminNav, counsellorNav } from "./nav";

export default function AdmissionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data } = useAuthContext();
  const nav = data?.user.desk === "admin" ? adminNav : counsellorNav;

  return (
    <RoleGuard desks={["admin", "counsellor"]}>
      <DashboardLayout nav={nav}>{children}</DashboardLayout>
    </RoleGuard>
  );
}
