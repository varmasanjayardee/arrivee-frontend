import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check } from "lucide-react";
import QueryContent from "@/app/(main)/_components/QueryContent";
import { FileSkeleton } from "@/app/(main)/_components/Skeletons";
import { Button } from "@/components/ui/button";
import { useAuthContext } from "@/context/auth-provider";
import { leadsQueryFn, leadSummaryQueryFn } from "@/lib/api";
import type { LeadFilters } from "@/lib/types";
import FamilyLink from "../../_components/FamilyLink";
import {
  LeadHeat,
  LeadStatusBadge,
  NextCall as NextCallTime,
} from "../../_components/LeadStatus";
import { getPercent, joinText } from "../../_components/format";
import CallCard from "./CallCard";
import { getFamilyName } from "./options";

const QUEUE_SIZE = 50;
const UP_NEXT = 3;

export default function NextCall({
  campus,
  onShowAll,
}: {
  campus: string;
  onShowAll: () => void;
}) {
  const { data: auth } = useAuthContext();
  const isAdmin = auth?.user.desk === "admin";
  const [passed, setPassed] = useState<number[]>([]);
  const [saved, setSaved] = useState("");
  const filters: LeadFilters = {
    campus: campus || undefined,
    view: "due",
    counsellor: isAdmin ? undefined : "me",
  };
  const query = useQuery({
    queryKey: ["admissions", "leads", "due", filters],
    queryFn: () => leadsQueryFn(filters, 1, QUEUE_SIZE),
  });
  const { data: summary } = useQuery({
    queryKey: ["admissions", "lead-summary", campus],
    queryFn: () => leadSummaryQueryFn(campus),
    staleTime: 60 * 1000,
  });

  return (
    <QueryContent query={query} skeleton={<FileSkeleton />}>
      {({ results, count }) => {
        // The most recently skipped lead comes back last.
        const queue = results.toSorted(
          (a, b) => passed.indexOf(a.id) - passed.indexOf(b.id),
        );
        const [family, ...rest] = queue;
        const done = summary?.done_today ?? 0;
        const total = done + count;
        const pass = (id: number) =>
          setPassed((ids) => [...ids.filter((other) => other !== id), id]);

        return (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <p className="shrink-0">
                <b className="text-base text-foreground tabular-nums">{done}</b>{" "}
                of {total} done today
                {!!summary?.overdue && (
                  <>
                    {" · "}
                    <b className="text-destructive">
                      {summary.overdue} overdue
                    </b>
                  </>
                )}
              </p>
              <div
                role="progressbar"
                aria-label="Calls done today"
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={done}
                className="h-1.5 flex-1 overflow-hidden rounded-full bg-border"
              >
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-300"
                  style={{ width: getPercent(done, total) }}
                />
              </div>
            </div>
            <p role="status" className="text-sm text-success empty:hidden">
              {saved}
            </p>
            {family ? (
              <CallCard
                key={family.id}
                family={family}
                onSkip={() => {
                  setSaved("");
                  pass(family.id);
                }}
                onSaved={() => {
                  setSaved(`Saved for ${getFamilyName(family)}.`);
                  pass(family.id);
                }}
              />
            ) : (
              <div className="flex flex-col items-center gap-3 rounded-3xl border bg-card px-6 py-12 text-center">
                <span className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-6" />
                </span>
                <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
                  All done
                </h2>
                <p className="text-sm text-muted-foreground">
                  No more calls are due today.
                </p>
                <Button variant="secondary" onClick={onShowAll}>
                  See all leads
                </Button>
              </div>
            )}
            {rest.length > 0 && (
              <section className="flex flex-col gap-3 pt-2">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="card-label">Up next</h2>
                  <p className="text-xs text-muted-foreground">
                    {count - 1} more
                  </p>
                </div>
                <ul className="divide-y rounded-xl border bg-card">
                  {rest.slice(0, UP_NEXT).map((next) => (
                    <li
                      key={next.id}
                      className="grid items-center gap-x-4 gap-y-2 px-4 py-3 text-sm sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)]"
                    >
                      <FamilyLink
                        familyId={next.id}
                        name={getFamilyName(next)}
                        description={joinText(
                          next.grade_name,
                          next.campus_name || "No campus",
                          next.lead.counsellor_name || "Unassigned",
                        )}
                      />
                      <div className="flex flex-wrap items-center gap-3">
                        <LeadHeat lead={next.lead} />
                        <LeadStatusBadge lead={next.lead} />
                      </div>
                      <div>
                        <NextCallTime lead={next.lead} />
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        );
      }}
    </QueryContent>
  );
}
