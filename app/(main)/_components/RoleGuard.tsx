"use client";

import { redirect } from "next/navigation";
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
    return <p className="p-6 text-muted-foreground">Loading...</p>;
  }
  if (!data.user.desk || !desks.includes(data.user.desk)) {
    redirect("/home");
  }
  return children;
}
