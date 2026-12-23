"use client";

import { redirect } from "next/navigation";
import { ArriveePageLoader } from "@/components/loader";
import { useAuthContext } from "@/context/auth-provider";
import { DESK_HOME } from "@/lib/desk";
import LogoutButton from "../_components/LogoutButton";

export default function HomePage() {
  const { data, error } = useAuthContext();

  if (data?.user.desk) {
    redirect(DESK_HOME[data.user.desk]);
  }
  if (!data && !error) {
    return <ArriveePageLoader />;
  }
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6">
      <p role="alert">
        {error?.message ?? "Your account doesn't have a dashboard in Arrivee."}
      </p>
      <LogoutButton />
    </main>
  );
}
