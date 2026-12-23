"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import ListPage from "@/app/(main)/_components/ListPage";
import { CardsSkeleton } from "@/app/(main)/_components/Skeletons";
import { useCampus } from "@/hooks/use-campus";
import { dailyReportQueryFn } from "@/lib/api";
import CampusReport from "./CampusReport";

export default function DailyReport() {
  const campus = useCampus();
  const query = useQuery({
    queryKey: ["admissions", "daily-report", campus],
    queryFn: () => dailyReportQueryFn(campus),
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
  });

  return (
    <ListPage
      skeleton={<CardsSkeleton />}
      title="Daily report"
      description="What each campus sends at the end of the day. The first lines fill from the system. Pick one campus to type the rest."
      query={query}
    >
      {({ date, campuses }) => (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          {campuses.map((report) => (
            <CampusReport
              key={`${date}-${report.campus_id}-${campuses.length}`}
              report={report}
              date={date}
              isEditable={campuses.length === 1}
            />
          ))}
        </div>
      )}
    </ListPage>
  );
}
