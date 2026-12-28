"use client";

import { Printer } from "lucide-react";
import PageHeader from "@/app/(main)/_components/PageHeader";
import { Button } from "@/components/ui/button";
import { useOnCampusVisits } from "@/hooks/use-visitor-desk";
import type { DeskVisitType } from "@/lib/types";
import ReportTable from "../../admission/_components/ReportTable";
import VisitBoard from "../../gate/_components/VisitBoard";
import {
  formatPeople,
  formatVisits,
  formatVisitTime,
} from "../../gate/_components/visit";

// Longest on campus first, because they are the ones to check on.
const sortByArrival = (visits: DeskVisitType[]) =>
  [...visits].sort((a, b) =>
    (a.checked_in_at ?? "").localeCompare(b.checked_in_at ?? ""),
  );

export default function OnCampus() {
  const query = useOnCampusVisits();
  const visits = sortByArrival(query.data ?? []);
  const people = visits.reduce((sum, { party_size }) => sum + party_size, 0);
  const summary = `${formatVisits(visits.length)}, ${formatPeople(people)}`;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="On campus now"
        description="Everyone checked in and not yet out. Print it as the visitor roll call in an evacuation."
        action={
          <Button
            variant="outline"
            className="print:hidden"
            disabled={!query.data}
            onClick={() => window.print()}
          >
            <Printer />
            Print roll call
          </Button>
        }
      />
      <div className="print:hidden">
        <VisitBoard
          title="On campus"
          description={query.data && summary}
          query={query}
          getVisits={sortByArrival}
          emptyMessage="No visitors are on campus right now."
        />
      </div>
      <div className="hidden text-sm print:block">
        <p className="mb-3">{summary}</p>
        <ReportTable
          isText
          head={["Name", "People", "Mobile", "Meeting", "Badge", "In since"]}
          rows={visits.map((visit) => ({
            key: String(visit.id),
            cells: [
              visit.name,
              visit.party_size,
              visit.phone_number,
              visit.host_name,
              visit.badge_number,
              visit.checked_in_at && formatVisitTime(visit.checked_in_at),
            ],
          }))}
        />
      </div>
    </div>
  );
}
