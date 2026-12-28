"use client";

import Link from "next/link";
import ListPage from "@/app/(main)/_components/ListPage";
import { CardsSkeleton } from "@/app/(main)/_components/Skeletons";
import { useAuthContext } from "@/context/auth-provider";
import { useFinanceSummary } from "@/hooks/use-finance-summary";
import {
  formatCount,
  formatDate,
  getPercent,
} from "../../admission/_components/format";
import ScoreCard from "../../admission/_components/home/ScoreCard";
import Section from "../../admission/_components/Section";
import StatCard from "../../admission/_components/StatCard";
import { formatRupees } from "../../admission/setup/fees/_components/fees";
import ClassTable from "./ClassTable";
import DayChart from "./DayChart";

export default function Home() {
  const { data: auth } = useAuthContext();
  const query = useFinanceSummary();

  return (
    <ListPage
      skeleton={<CardsSkeleton />}
      title={auth?.campus?.name ?? auth?.school?.name ?? "Home"}
      description={formatDate(new Date(), {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })}
      query={query}
    >
      {({ received, to_check, to_collect, rejected, today, ...data }) => {
        const raised = [received, to_check, to_collect].reduce(
          (sum, { amount }) => sum + Number(amount),
          0,
        );
        const payments = (count: number) => formatCount(count, "payment");

        return (
          <div className="flex flex-col gap-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <ScoreCard score={data.score} />
              <Section title="Today">
                <ul className="-mx-2 divide-y">
                  {[
                    {
                      label: "Collected today",
                      money: today,
                      note: payments(today.count),
                      href: "/finance/payments?status=success",
                    },
                    {
                      label: "Receipts to check",
                      money: to_check,
                      note: payments(to_check.count),
                      href: "/finance/payments?status=pending",
                    },
                    {
                      label: "Fees to collect",
                      money: to_collect,
                      note: formatCount(to_collect.count, "fee"),
                      href: "/finance/dues",
                    },
                    {
                      label: "Not accepted",
                      money: rejected,
                      note: payments(rejected.count),
                      href: "/finance/payments?status=failed",
                    },
                  ].map(({ label, money, note, href }) => (
                    <li key={label}>
                      <Link
                        href={href}
                        className="flex items-center justify-between gap-3 px-2 py-2.5 transition-colors outline-none hover:bg-muted focus-visible:bg-muted"
                      >
                        <span>
                          <span className="block font-semibold">{label}</span>
                          <span className="text-xs text-muted-foreground">
                            {note}
                          </span>
                        </span>
                        <span className="text-[0.9375rem] font-bold tabular-nums">
                          {formatRupees(Number(money.amount))}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Section>
            </div>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <StatCard
                label="Fees raised"
                value={formatRupees(raised)}
                description="Collected, to check and to collect"
              />
              <StatCard
                label="Collected"
                value={formatRupees(Number(received.amount))}
                description={`${getPercent(Number(received.amount), raised)} of fees raised`}
              />
              <StatCard
                label="To check"
                value={formatRupees(Number(to_check.amount))}
                description="Receipts families sent"
              />
              <StatCard
                label="To collect"
                value={formatRupees(Number(to_collect.amount))}
                description="Children on a fee step"
              />
            </div>
            <DayChart days={data.days} by_month={data.by_month} />
            <ClassTable classes={data.classes} />
          </div>
        );
      }}
    </ListPage>
  );
}
