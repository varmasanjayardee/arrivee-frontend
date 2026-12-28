import type { FinanceSummaryType } from "@/lib/types";
import ColumnChart from "../../admission/_components/ColumnChart";
import { formatCount, formatDate } from "../../admission/_components/format";
import { formatRupees } from "../../admission/setup/fees/_components/fees";

const getText = (amount: number, count: number) =>
  `${formatRupees(amount)} from ${formatCount(count, "payment")}`;

export default function DayChart({
  days,
  by_month: isByMonth,
}: Pick<FinanceSummaryType, "days" | "by_month">) {
  const columns = days.map(({ date, amount, count }) => ({
    key: date,
    label: formatDate(
      date,
      isByMonth
        ? { month: "short", year: "numeric" }
        : { day: "numeric", month: "short" },
    ),
    value: Number(amount),
    text: getText(Number(amount), count),
  }));
  const period = [...new Set([columns.at(0)?.label, columns.at(-1)?.label])]
    .filter(Boolean)
    .join(" to ");
  const total = columns.reduce((sum, { value }) => sum + value, 0);
  const count = days.reduce((sum, day) => sum + day.count, 0);

  return (
    <ColumnChart
      title={isByMonth ? "Collected each month" : "Collected each day"}
      summary={`${period}: ${getText(total, count)}`}
      columns={columns}
    />
  );
}
