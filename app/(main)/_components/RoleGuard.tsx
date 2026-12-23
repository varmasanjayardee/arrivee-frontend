"use client";

import { redirect } from "next/navigation";
import { ArriveePageLoader } from "@/components/loader";
import { useAuthContext } from "@/context/auth-provider";
import type { Desk } from "@/lib/desk";

export default function RoleGuard({
  desks,
  children,
}: {
  desks: Desk[];
  children: React.ReactNode;
}) {
  const { data, error } = useAuthContext();

  if (error) {
    return (
      <p role="alert" className="p-6 text-destructive">
        {error.message}
      </p>
    );
  }
  if (!data) {
    return <ArriveePageLoader />;
  }
  if (!data.user.desk || !desks.includes(data.user.desk)) {
    redirect("/home");
  }
  return children;
}
