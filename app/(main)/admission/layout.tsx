"use client";

import { usePathname } from "next/navigation";
import { useAuthContext } from "@/context/auth-provider";
import { useNavCounts } from "@/hooks/use-nav-counts";
import DashboardLayout from "../_components/DashboardLayout";
import RoleGuard from "../_components/RoleGuard";
import CampusTabs from "./_components/CampusTabs";
import { adminNav, counsellorNav, getNavWithCounts } from "./nav";

const PATHS_WITHOUT_CAMPUS = [
  "/admission/setup",
  "/admission/slots",
  "/admission/emails",
  "/admission/families/",
];

function AdmissionDashboard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data } = useAuthContext();
  const { data: counts } = useNavCounts();
  const nav = data?.user.desk === "admin" ? adminNav : counsellorNav;
  const hasCampus = !PATHS_WITHOUT_CAMPUS.some((path) =>
    pathname.startsWith(path),
  );

  return (
    <DashboardLayout
      nav={getNavWithCounts(nav, counts)}
      header={hasCampus && <CampusTabs />}
    >
      {children}
    </DashboardLayout>
  );
}

export default function AdmissionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard desks={["admin", "counsellor"]}>
      <AdmissionDashboard>{children}</AdmissionDashboard>
    </RoleGuard>
  );
}
