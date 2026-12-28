"use client";

import { useQuery } from "@tanstack/react-query";
import UserAvatar from "@/app/(main)/_components/UserAvatar";
import { CardsSkeleton } from "@/app/(main)/_components/Skeletons";
import { Button } from "@/components/ui/button";
import { profileQueryFn } from "@/lib/api";
import SettingsHeading from "../../_components/SettingsHeading";
import ProfileDetails from "./ProfileDetails";
import ProfileForm from "./ProfileForm";

function formatDate(date: string | null) {
  return (
    date &&
    new Date(`${date}T00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  );
}

export default function Profile() {
  const { data, error, refetch } = useQuery({
    queryKey: ["profile"],
    queryFn: profileQueryFn,
  });

  return (
    <div className="flex flex-col gap-6">
      <SettingsHeading
        title="Profile"
        description="Your personal and contact details."
      />
      {error && !data && (
        <div role="alert" className="flex flex-col items-start gap-3">
          <p className="text-destructive">{error.message}</p>
          <Button variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      )}
      {!data && !error && <CardsSkeleton count={2} />}
      {data && (
        <div className="grid items-start gap-6 lg:grid-cols-3">
          <div className="min-w-0 rounded-xl border bg-card lg:col-span-2">
            <div className="flex items-center gap-4 border-b p-6">
              <UserAvatar
                name={data.name || data.email}
                photoUrl={data.photo_url}
                className="size-16 text-xl"
              />
              <div className="min-w-0">
                <h2 className="truncate text-2xl font-bold tracking-tight">
                  {[data.personal.salutation, data.name || data.email]
                    .filter(Boolean)
                    .join(" ")}
                </h2>
                <p className="truncate text-sm text-muted-foreground">
                  {[data.work.designation || data.role, data.campus]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              </div>
            </div>
            <ProfileForm profile={data} />
          </div>
          <div className="flex flex-col gap-6">
            <ProfileDetails
              title="Work"
              description="Kept by your school office. Ask them to change it."
              details={[
                ["Employee ID", data.work.employee_id],
                ["Designation", data.work.designation],
                ["Department", data.work.department],
                ["Joined", formatDate(data.work.joining_date)],
                ["Reports to", data.work.reporting_authority],
              ]}
            />
            <ProfileDetails
              title="Sign-in"
              details={[
                ["Email", data.email],
                ["Role", data.role],
                ["School", data.school],
                ["Campus", data.campus],
              ]}
            />
          </div>
        </div>
      )}
    </div>
  );
}
