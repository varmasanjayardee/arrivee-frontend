"use client";

import Link from "next/link";
import { QrCode, UserPlus } from "lucide-react";
import PageHeader from "@/app/(main)/_components/PageHeader";
import {
  useDeskInfo,
  useDeskToday,
  useDeskVisits,
} from "@/hooks/use-visitor-desk";
import LiveClock from "./LiveClock";
import VisitBoard from "./VisitBoard";
import VisitSearch from "./VisitSearch";

const FIGURES = [
  { name: "expected", label: "Expected", query: "?status=expected" },
  { name: "pending", label: "Waiting", query: "?status=pending" },
  { name: "checked_out", label: "Left", query: "?status=checked_out" },
  // This figure also counts cancelled and didn't come, so it opens the whole day.
  { name: "turned_away", label: "Turned away or didn't come", query: "" },
] as const;

const ACTION_CLASS =
  "flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors outline-none focus-visible:underline [&_svg]:size-4";

export default function GateHome() {
  const { data: desk } = useDeskInfo();
  const { data: today, error } = useDeskToday();
  const visits = useDeskVisits();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Today at the gate"
        description={desk?.gate_name || undefined}
        action={<LiveClock />}
      />
      <section className="overflow-hidden rounded-xl bg-sidebar-blend text-sidebar-foreground">
        <div className="flex flex-wrap items-end justify-between gap-4 p-6">
          <div>
            <h2 className="text-xs font-semibold tracking-wider text-sidebar-foreground/70 uppercase">
              On campus now
            </h2>
            <p className="mt-2 flex flex-wrap items-baseline gap-x-3">
              <span className="text-5xl font-bold tabular-nums">
                {today?.on_site ?? "–"}
              </span>
              <span className="text-sm text-sidebar-foreground/70">
                {error?.message ?? `of ${today?.total ?? "–"} visits today`}
              </span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/gate/scan"
              className={`${ACTION_CLASS} bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90`}
            >
              <QrCode />
              Scan a pass
            </Link>
            <Link
              href="/gate/add"
              className={`${ACTION_CLASS} border border-sidebar-foreground/30 hover:bg-sidebar-accent`}
            >
              <UserPlus />
              Add a visitor
            </Link>
          </div>
        </div>
        <ul className="grid grid-cols-2 border-t border-sidebar-border sm:grid-cols-4">
          {FIGURES.map(({ name, label, query }) => (
            <li key={name}>
              <Link
                href={`/gate/visitors${query}`}
                className="block h-full px-6 py-4 transition-colors outline-none hover:bg-sidebar-accent focus-visible:bg-sidebar-accent"
              >
                <span className="block text-xs text-sidebar-foreground/70">
                  {label}
                </span>
                <span className="text-xl font-bold tabular-nums">
                  {today?.[name] ?? "–"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <VisitSearch />
      <VisitBoard
        title="Arriving today"
        query={visits}
        getVisits={(data) =>
          data.filter(({ status }) =>
            ["pending", "expected", "checked_in"].includes(status),
          )
        }
        emptyMessage="Nobody else is expected today. Add a walk-in with Add a visitor."
      />
    </div>
  );
}
