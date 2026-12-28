"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import ListPage from "@/app/(main)/_components/ListPage";
import { TableSkeleton } from "@/app/(main)/_components/Skeletons";
import { Input } from "@/components/ui/input";
import { deskAnalyticsQueryFn } from "@/lib/api";
import type { DeskAnalyticsType } from "@/lib/types";
import ColumnChart from "../../admission/_components/ColumnChart";
import StatCard from "../../admission/_components/StatCard";
import {
  formatClock,
  formatCount,
  formatDate,
  formatShare,
} from "../../admission/_components/format";
import BarList from "../../admission/analytics/_components/BarList";
import { formatMinutes, formatVisits } from "../../gate/_components/visit";

const MAX_DAY_COLUMNS = 92;

const toDay = (date: Date) => date.toLocaleDateString("en-CA");

function getDaysAgo(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return toDay(date);
}

// The API leaves out days without a visit. A long period is shown by month.
function getPeriodColumns(
  from: string,
  to: string,
  days: DeskAnalyticsType["by_day"],
) {
  const counts = new Map<string, number>();
  for (
    const date = new Date(`${from}T00:00`);
    toDay(date) <= to;
    date.setDate(date.getDate() + 1)
  ) {
    counts.set(toDay(date), 0);
  }
  days.forEach(({ day, count }) => counts.set(day, count));
  const isByMonth = counts.size > MAX_DAY_COLUMNS;
  const columns = new Map<string, number>();
  counts.forEach((count, day) => {
    const key = isByMonth ? `${day.slice(0, 7)}-01` : day;
    columns.set(key, (columns.get(key) ?? 0) + count);
  });

  return {
    isByMonth,
    columns: [...columns].map(([key, value]) => ({
      key,
      label: formatDate(
        key,
        isByMonth
          ? { month: "short", year: "numeric" }
          : { day: "numeric", month: "short" },
      ),
      value,
      text: formatVisits(value),
    })),
  };
}

const getBars = (rows: DeskAnalyticsType["by_gate"]) =>
  rows.map(({ label, count }) => ({ label, value: count }));

export default function DeskAnalytics() {
  const [from, setFrom] = useState(getDaysAgo(29));
  const [to, setTo] = useState(toDay(new Date()));
  const query = useQuery({
    queryKey: ["admissions", "desk", "reception", "analytics", from, to],
    queryFn: async () => ({
      ...(await deskAnalyticsQueryFn(from, to)),
      from,
      to,
    }),
    placeholderData: keepPreviousData,
  });

  function renderDate(
    label: string,
    value: string,
    onChange: (value: string) => void,
    limits: { min?: string; max?: string },
  ) {
    return (
      <label className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">{label}</span>
        <Input
          type="date"
          required
          className="w-fit"
          min="2000-01-01"
          defaultValue={value}
          {...limits}
          onChange={({ target }) => {
            // A half-typed date is out of range until its year is complete.
            if (target.validity.valid) onChange(target.value);
          }}
        />
      </label>
    );
  }

  return (
    <ListPage
      title="Desk analytics"
      description="Who came, when, why, and how long they waited for their host."
      query={query}
      skeleton={<TableSkeleton stats={4} />}
      action={
        <div className="flex flex-wrap gap-3">
          {renderDate("From", from, setFrom, { max: to })}
          {renderDate("To", to, setTo, { min: from })}
        </div>
      }
    >
      {(data) => {
        const period = getPeriodColumns(data.from, data.to, data.by_day);
        const formatWait = (minutes: number | null) =>
          minutes === null ? undefined : formatMinutes(minutes);

        return (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
              <StatCard label="Visits" value={data.total} />
              <StatCard
                label="Came"
                value={data.came}
                description={formatShare(data.came, data.total)}
              />
              <StatCard label="Didn't come" value={data.no_show} />
              <StatCard label="Turned away" value={data.turned_away} />
              <StatCard
                label="Wait for host"
                value={formatWait(data.avg_wait)}
                description={
                  data.avg_wait === null
                    ? "Mark “Host came” to measure it"
                    : "On average"
                }
              />
              <StatCard
                label="Stay"
                value={formatWait(data.avg_stay)}
                description={`On average. ${formatCount(data.host_alerts, "host")} alerted`}
              />
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <ColumnChart
                title={period.isByMonth ? "Visits by month" : "Visits by day"}
                summary={`${formatVisits(data.total)} in this period`}
                columns={period.columns}
              />
              <ColumnChart
                title="Arrivals by hour"
                summary={`${data.came} checked in`}
                columns={data.by_hour.map(({ hour, count }) => ({
                  key: String(hour),
                  label: formatClock(new Date(2000, 0, 1, hour).toISOString()),
                  value: count,
                  text: `${count} checked in`,
                }))}
              />
              <BarList
                title="By purpose"
                description="Why they came"
                rows={getBars(data.by_purpose)}
              />
              <BarList
                title="By gate"
                description="Where they came in"
                rows={getBars(data.by_gate)}
              />
            </div>
          </div>
        );
      }}
    </ListPage>
  );
}
