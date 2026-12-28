import type { ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import QueryContent from "@/app/(main)/_components/QueryContent";
import { Skeleton } from "@/components/ui/skeleton";
import type { DeskVisitType } from "@/lib/types";
import Section from "../../admission/_components/Section";
import VisitRows from "./VisitRows";

export default function VisitBoard({
  query,
  getVisits = (visits) => visits,
  getNote,
  emptyMessage,
  ...section
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  query: UseQueryResult<DeskVisitType[]>;
  getVisits?: (visits: DeskVisitType[]) => DeskVisitType[];
  getNote?: (visit: DeskVisitType) => string;
  emptyMessage: string;
}) {
  return (
    <Section {...section}>
      <QueryContent
        query={query}
        skeleton={
          <div role="status" aria-label="Loading" className="grid gap-3">
            {[0, 1, 2].map((row) => (
              <Skeleton key={row} className="h-12 rounded-lg" />
            ))}
          </div>
        }
      >
        {(data) => {
          const visits = getVisits(data);
          return visits.length > 0 ? (
            <VisitRows visits={visits} hasActions getNote={getNote} />
          ) : (
            <p className="py-6 text-center text-muted-foreground">
              {emptyMessage}
            </p>
          );
        }}
      </QueryContent>
    </Section>
  );
}
