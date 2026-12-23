"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import ListPage from "@/app/(main)/_components/ListPage";
import { CardsSkeleton } from "@/app/(main)/_components/Skeletons";
import { useAuthContext } from "@/context/auth-provider";
import { useCampus } from "@/hooks/use-campus";
import { overviewQueryFn } from "@/lib/api";
import { formatRupees } from "../../setup/fees/_components/fees";
import StatCard from "../StatCard";
import { formatClock, formatCount, formatDate, formatShare } from "../format";
import CampusComparison from "./CampusComparison";
import Classes from "./Classes";
import Pipeline from "./Pipeline";
import ScoreCard from "./ScoreCard";
import Synopsis from "./Synopsis";
import Week from "./Week";

export default function Home() {
  const campus = useCampus();
  const { data: auth } = useAuthContext();
  const query = useQuery({
    queryKey: ["admissions", "overview", campus],
    queryFn: () => overviewQueryFn(campus),
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
  });
  const { data } = query;
  const isComparing = !!data && data.campuses.length > 1;
  const name = isComparing
    ? "All campuses"
    : (data?.campuses[0]?.name ?? auth?.school?.name ?? "Home");

  return (
    <ListPage
      skeleton={<CardsSkeleton />}
      title={name}
      description={
        data &&
        `${formatDate(data.now, {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })}, ${formatClock(data.now)}`
      }
      query={query}
    >
      {({ scope, campuses, now }) => (
        <div className="flex flex-col gap-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <ScoreCard
              score={scope.score}
              campuses={isComparing ? campuses : []}
            />
            <Synopsis metrics={scope} name={name} now={now} />
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            <StatCard
              label="Leads"
              value={scope.leads.total}
              description={`Not started ${formatShare(scope.leads.not_started, scope.leads.total)}`}
            />
            <StatCard
              label="Applications"
              value={scope.applications}
              description={`${formatShare(scope.leads.applied, scope.leads.total)} leads`}
            />
            <StatCard
              label="Visits booked"
              value={scope.visits_booked}
              description={`Visited ${formatShare(scope.visited, scope.applications)}`}
            />
            <StatCard
              label="Enrolled"
              value={scope.enrolled}
              description={formatShare(scope.enrolled, scope.applications)}
            />
            <StatCard
              label="Fees received"
              value={formatRupees(Number(scope.fees.received))}
              description={`From ${formatCount(scope.fees.payments, "payment")}`}
            />
          </div>
          {isComparing && (
            <CampusComparison scope={scope} campuses={campuses} />
          )}
          <Pipeline metrics={scope} />
          <Classes classes={scope.classes} />
          <Week metrics={scope} />
        </div>
      )}
    </ListPage>
  );
}
