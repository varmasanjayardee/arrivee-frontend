import Link from "next/link";
import { cn } from "@/lib/utils";
import Section from "../../_components/Section";
import { getPercent } from "../../_components/format";

type Row = { label: string; value: number; share?: string; href?: string };

const ROW_CLASS =
  "grid grid-cols-[6.5rem_minmax(0,1fr)_5rem] items-center gap-3 rounded-lg px-2 py-1.5 sm:grid-cols-[10rem_minmax(0,1fr)_5rem]";
const FORMATTED_ROW_CLASS =
  "grid-cols-[6.5rem_minmax(0,1fr)_8.5rem] sm:grid-cols-[10rem_minmax(0,1fr)_8.5rem]";

export default function BarList({
  title,
  description,
  rows,
  formatValue,
}: {
  title: string;
  description: string;
  rows: Row[];
  formatValue?: (value: number) => string;
}) {
  const rowClass = cn(ROW_CLASS, formatValue && FORMATTED_ROW_CLASS);
  const max = Math.max(...rows.map(({ value }) => value));
  const total = rows.reduce((sum, { value }) => sum + value, 0);

  return (
    <Section title={title} description={description}>
      {rows.length === 0 && (
        <p className="text-muted-foreground">Nothing to show yet.</p>
      )}
      <ul className="-mx-2 flex flex-col">
        {rows.map(({ label, value, href, share }) => {
          const row = (
            <>
              <span className="truncate" title={label}>
                {label}
              </span>
              <span aria-hidden className="h-2.5">
                <span
                  className="block h-full rounded-full bg-highlight"
                  style={{ width: getPercent(value, max) }}
                />
              </span>
              <span className="text-right whitespace-nowrap tabular-nums">
                <span className="text-sm font-semibold">
                  {formatValue?.(value) ?? value}
                </span>{" "}
                <span className="text-xs text-muted-foreground">
                  {share ?? getPercent(value, total)}
                </span>
              </span>
            </>
          );
          return (
            <li key={label}>
              {href ? (
                <Link
                  href={href}
                  className={cn(
                    rowClass,
                    "transition-colors outline-none hover:bg-muted focus-visible:bg-muted",
                  )}
                >
                  {row}
                </Link>
              ) : (
                <div className={rowClass}>{row}</div>
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
