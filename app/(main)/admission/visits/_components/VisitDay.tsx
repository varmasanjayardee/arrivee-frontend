"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import DataTable from "@/app/(main)/_components/DataTable";
import ListPage from "@/app/(main)/_components/ListPage";
import { TableSkeleton } from "@/app/(main)/_components/Skeletons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCampus } from "@/hooks/use-campus";
import { visitsQueryFn } from "@/lib/api";
import type { VisitType } from "@/lib/types";
import StatCard from "../../_components/StatCard";
import { formatDate } from "../../_components/format";
import { columns } from "./columns";

const toDay = (date: Date) => date.toLocaleDateString("en-CA");

function addDays(day: string, days: number) {
  const date = new Date(`${day}T00:00`);
  date.setDate(date.getDate() + days);
  return toDay(date);
}

const countVisits = (visits: VisitType[], statuses: string[]) =>
  visits.filter(({ status }) => statuses.includes(status)).length;

export default function VisitDay() {
  const campus = useCampus();
  const today = toDay(new Date());
  const [day, setDay] = useState(today);
  const query = useQuery({
    queryKey: ["admissions", "visits", day, campus],
    queryFn: () => visitsQueryFn(day, campus),
    placeholderData: keepPreviousData,
  });

  return (
    <ListPage
      skeleton={<TableSkeleton stats={4} />}
      title="Visit day"
      description="Families visiting the campus. Checking a family in completes their Visit day step."
      action={
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon-lg"
            aria-label="The day before"
            onClick={() => setDay(addDays(day, -1))}
          >
            <ChevronLeft />
          </Button>
          <Input
            type="date"
            aria-label="Day"
            className="w-40"
            value={day}
            onChange={(event) =>
              event.target.value && setDay(event.target.value)
            }
          />
          <Button
            variant="outline"
            size="icon-lg"
            aria-label="The day after"
            onClick={() => setDay(addDays(day, 1))}
          >
            <ChevronRight />
          </Button>
          {day !== today && (
            <Button variant="ghost" onClick={() => setDay(today)}>
              Today
            </Button>
          )}
        </div>
      }
      query={query}
    >
      {(visits) => (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Booked"
              value={visits.length}
              description={formatDate(day, {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            />
            <StatCard
              label="Still to come"
              value={countVisits(visits, ["pending", "expected"])}
            />
            <StatCard
              label="Checked in"
              value={countVisits(visits, ["checked_in", "checked_out"])}
            />
            <StatCard
              label="Didn't come or cancelled"
              value={countVisits(visits, ["no_show", "cancelled", "rejected"])}
            />
          </div>
          <DataTable
            data={visits}
            columns={columns}
            searchLabel="Search by family or phone"
            emptyMessage="No family visits found on this day."
          />
        </div>
      )}
    </ListPage>
  );
}
