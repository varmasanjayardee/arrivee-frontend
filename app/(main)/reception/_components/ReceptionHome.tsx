"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { FileText, UserPlus } from "lucide-react";
import ListPage from "@/app/(main)/_components/ListPage";
import { CardsSkeleton } from "@/app/(main)/_components/Skeletons";
import { Button } from "@/components/ui/button";
import { useAuthContext } from "@/context/auth-provider";
import { useNow } from "@/hooks/use-now";
import {
  useDeskVisits,
  useOnCampusVisits,
  usePendingVisits,
} from "@/hooks/use-visitor-desk";
import { receptionTodayQueryFn } from "@/lib/api";
import type { DeskVisitType } from "@/lib/types";
import ScoreCard from "../../admission/_components/home/ScoreCard";
import Section from "../../admission/_components/Section";
import LiveClock from "../../gate/_components/LiveClock";
import VisitBoard from "../../gate/_components/VisitBoard";
import VisitSearch from "../../gate/_components/VisitSearch";
import {
  formatMinutes,
  getMinutesSince,
  LONG_STAY_MINUTES,
  LONG_WAIT_MINUTES,
} from "../../gate/_components/visit";

const MINUTE = 60 * 1000;

export default function ReceptionHome() {
  const now = useNow();
  const { data: auth } = useAuthContext();
  const query = useQuery({
    queryKey: ["admissions", "desk", "reception", "home"],
    queryFn: receptionTodayQueryFn,
    staleTime: MINUTE / 2,
    refetchInterval: MINUTE,
  });
  const pending = usePendingVisits();
  const onCampus = useOnCampusVisits();
  const admissions = useDeskVisits({ purpose: "admission" });

  const getStay = (visit: DeskVisitType) =>
    getMinutesSince(visit.checked_in_at, now);
  const needsDesk = (visit: DeskVisitType) =>
    getStay(visit) >= LONG_STAY_MINUTES ||
    (!visit.met_at && getStay(visit) >= LONG_WAIT_MINUTES);

  function getCheckNote(visit: DeskVisitType) {
    if (getStay(visit) >= LONG_STAY_MINUTES) {
      return "Here longer than expected. Check they're still here, or check them out.";
    }
    return visit.host_name
      ? `${visit.host_name} hasn't come after ${formatMinutes(getStay(visit))}`
      : `No host chosen after ${formatMinutes(getStay(visit))}`;
  }

  return (
    <ListPage
      title={auth?.campus?.name ?? "Reception"}
      description={auth?.school?.name}
      query={query}
      skeleton={<CardsSkeleton />}
      action={
        <div className="flex flex-wrap items-center gap-2">
          <LiveClock />
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/reception/enquiry" />}
          >
            <FileText />
            Add an enquiry
          </Button>
          <Button nativeButton={false} render={<Link href="/reception/add" />}>
            <UserPlus />
            Add a visitor
          </Button>
        </div>
      }
    >
      {(today) => (
        <div className="flex flex-col gap-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <ScoreCard score={today.score}>
              {[
                {
                  label: "Walk-ins to approve",
                  note: "Sent from the gate",
                  value: today.score.pending,
                },
                {
                  label: "Admission visits today",
                  note: "Booked by families",
                  value: today.admissions,
                },
                {
                  label: "Enquiries today",
                  note: "Website, phone and walk-in",
                  value: today.enquiries,
                },
              ].map(({ label, note, value }) => (
                <li
                  key={label}
                  className="flex items-center justify-between gap-3 py-2"
                >
                  <span>
                    <span className="block font-semibold">{label}</span>
                    <span className="text-xs text-muted-foreground">
                      {note}
                    </span>
                  </span>
                  <span className="text-[0.9375rem] font-bold tabular-nums">
                    {value}
                  </span>
                </li>
              ))}
            </ScoreCard>
            <Section title="Today">
              <ul className="grid flex-1 grid-cols-2 gap-3">
                {[
                  {
                    label: "Expected",
                    value: today.expected,
                    note: "Still to arrive",
                    href: "/reception/visitors?status=expected",
                  },
                  {
                    label: "On campus",
                    // Any day, so it matches the menu's count.
                    value: onCampus.data?.length,
                    note: "Checked in",
                    href: "/reception/on-campus",
                  },
                  {
                    label: "Waiting for approval",
                    value: today.score.pending,
                    note: "Walk-ins",
                    href: "/reception/approvals",
                  },
                  {
                    label: "Left",
                    value: today.checked_out,
                    note: "Checked out",
                    href: "/reception/visitors?status=checked_out",
                  },
                ].map(({ label, value, note, href }) => (
                  <li key={label}>
                    <Link
                      href={href}
                      className="block h-full rounded-lg bg-secondary p-4 transition-colors outline-none hover:bg-muted focus-visible:bg-muted"
                    >
                      <span className="card-label block">{label}</span>
                      <span className="mt-1 block text-2xl font-bold tracking-tight md:text-3xl tabular-nums">
                        {value ?? "–"}
                      </span>
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {note}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          </div>
          <VisitBoard
            title="Waiting for approval"
            query={pending}
            emptyMessage="Nobody to approve. New walk-ins from the gate show here."
          />
          <VisitBoard
            title="Admission visits today"
            query={admissions}
            emptyMessage="No family has booked a visit today."
          />
          {onCampus.data?.some(needsDesk) && (
            <VisitBoard
              title="Check on them"
              description="Waiting too long for their host, or here too long."
              query={onCampus}
              getVisits={(visits) => visits.filter(needsDesk)}
              getNote={getCheckNote}
              emptyMessage="Nobody has been waiting long."
            />
          )}
          <VisitSearch />
        </div>
      )}
    </ListPage>
  );
}
