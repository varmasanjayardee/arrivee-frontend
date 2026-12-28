"use client";

import { useState } from "react";
import ListPage from "@/app/(main)/_components/ListPage";
import { CardsSkeleton } from "@/app/(main)/_components/Skeletons";
import { useFinanceSummary } from "@/hooks/use-finance-summary";
import type { FeePaymentFilters, MoneyType } from "@/lib/types";
import { formatCount } from "../../../admission/_components/format";
import StatCard from "../../../admission/_components/StatCard";
import BarList from "../../../admission/analytics/_components/BarList";
import { formatRupees } from "../../../admission/setup/fees/_components/fees";
import ClassTable from "../../_components/ClassTable";
import DayChart from "../../_components/DayChart";
import Filters from "../../_components/Filters";

const getMoneyRows = (rows: (MoneyType & { label: string })[]) =>
  rows.map(({ label, amount }) => ({ label, value: Number(amount) }));

export default function Analytics() {
  const [filters, setFilters] = useState<FeePaymentFilters>({});
  const query = useFinanceSummary(filters);

  return (
    <ListPage
      skeleton={<CardsSkeleton />}
      title="Analytics"
      description="Admission fees by day, class, fee and way to pay. Fees to collect are always as of today."
      query={query}
    >
      {({ received, to_check, rejected, to_collect, ...data }) => (
        <div className="flex flex-col gap-4">
          <Filters value={filters} hasPaymentFilters onChange={setFilters} />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            {[
              { label: "Collected", ...received },
              { label: "To check", ...to_check },
              { label: "To collect", ...to_collect },
              { label: "Not accepted", ...rejected },
            ].map(({ label, amount, count }) => (
              <StatCard
                key={label}
                label={label}
                value={formatRupees(Number(amount))}
                description={formatCount(
                  count,
                  label === "To collect" ? "fee" : "payment",
                )}
              />
            ))}
            <StatCard
              label="Average payment"
              value={formatRupees(
                Math.round(Number(received.amount) / (received.count || 1)),
              )}
              description="Of collected payments"
            />
          </div>
          <DayChart days={data.days} by_month={data.by_month} />
          <div className="grid items-start gap-4 lg:grid-cols-2">
            <BarList
              title="By class"
              description="Collected"
              formatValue={formatRupees}
              rows={data.classes.map(({ label, received }) => ({
                label,
                value: Number(received),
              }))}
            />
            <BarList
              title="By way to pay"
              description="Collected"
              formatValue={formatRupees}
              rows={getMoneyRows(data.methods)}
            />
            <BarList
              title="By fee"
              description="Collected"
              formatValue={formatRupees}
              rows={getMoneyRows(data.kinds)}
            />
            <BarList
              title="By fee head"
              description="What collected fees were for"
              formatValue={formatRupees}
              rows={getMoneyRows(data.heads)}
            />
          </div>
          <ClassTable classes={data.classes} />
        </div>
      )}
    </ListPage>
  );
}
