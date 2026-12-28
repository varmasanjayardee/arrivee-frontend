"use client";

import { Download } from "lucide-react";
import DownloadButton from "@/app/(main)/_components/DownloadButton";
import PageHeader from "@/app/(main)/_components/PageHeader";
import { Button } from "@/components/ui/button";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { useNow } from "@/hooks/use-now";
import { useDeskVisits, useOnCampusVisits } from "@/hooks/use-visitor-desk";
import { deskVisitActionMutationFn, visitorsExportQueryFn } from "@/lib/api";
import type { DeskVisitType } from "@/lib/types";
import Section from "../../admission/_components/Section";
import VisitBoard from "../../gate/_components/VisitBoard";
import { formatVisits } from "../../gate/_components/visit";

async function markNoShows(visits: DeskVisitType[]) {
  let failed = 0;
  for (const { id } of visits) {
    try {
      await deskVisitActionMutationFn("reception", id, "no_show");
    } catch {
      failed += 1;
    }
  }
  return failed;
}

export default function CloseDay() {
  const now = useNow();
  const today = useDeskVisits();
  const onCampus = useOnCampusVisits();
  const { mutate, isPending, data: failed } = useAdmissionMutation(markNoShows);
  const getLate = (visits: DeskVisitType[]) =>
    visits.filter(
      ({ status, expected_at }) =>
        status === "expected" && new Date(expected_at).getTime() < now,
    );
  const late = getLate(today.data ?? []);
  const badges = (onCampus.data ?? []).filter(
    ({ badge_number }) => badge_number,
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Close the day"
        description="Before the desk shuts: mark who didn't come, make sure nobody is still inside, collect badges and keep the day's log."
        action={
          <DownloadButton
            variant="outline"
            icon={<Download />}
            queryFn={() => visitorsExportQueryFn({})}
          >
            Download today&apos;s log
          </DownloadButton>
        }
      />
      {!!failed && (
        <p role="alert" className="text-sm text-destructive">
          {formatVisits(failed)} couldn&apos;t be marked. Try the rest one by
          one.
        </p>
      )}
      <VisitBoard
        title="Didn't arrive"
        description="Expected earlier today and never checked in."
        query={today}
        getVisits={getLate}
        emptyMessage="Everyone expected so far has arrived."
        action={
          late.length > 1 && (
            <Button size="sm" disabled={isPending} onClick={() => mutate(late)}>
              {isPending ? "Marking..." : `Mark all ${late.length}`}
            </Button>
          )
        }
      />
      <VisitBoard
        title="Still on campus"
        description="Check each one out, or confirm with their host that they've left."
        query={onCampus}
        emptyMessage="Nobody is still on campus."
      />
      {badges.length > 0 && (
        <Section
          title="Badges still out"
          description="Collect these before you close."
        >
          <ul className="flex flex-col gap-1 text-warning">
            {badges.map(({ id, badge_number, name }) => (
              <li key={id}>
                <span className="font-semibold">{badge_number}</span> with{" "}
                {name}
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}
