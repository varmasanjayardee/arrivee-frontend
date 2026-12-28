import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { FeePaymentFilters } from "@/lib/types";
import GradeFilter from "../../admission/applications/_components/GradeFilter";
import FeeKindFilter from "../../admission/setup/fees/_components/FeeKindFilter";
import WayFilter from "./WayFilter";
import YearFilter from "./YearFilter";

const DATES = [
  { name: "date_from", label: "From" },
  { name: "date_to", label: "To" },
] as const;

export default function Filters({
  value,
  hasPaymentFilters = false,
  onChange,
}: {
  value: FeePaymentFilters;
  hasPaymentFilters?: boolean;
  onChange: (filters: FeePaymentFilters) => void;
}) {
  const [resetCount, setResetCount] = useState(0);
  const setFilter = (name: keyof FeePaymentFilters) => (next: string) =>
    onChange({ ...value, [name]: next || undefined });

  return (
    <div key={resetCount} className="flex flex-wrap items-center gap-2">
      <FeeKindFilter onChange={setFilter("kind")} />
      <GradeFilter onChange={setFilter("grade")} />
      <YearFilter onChange={setFilter("year")} />
      {hasPaymentFilters && (
        <>
          <WayFilter onChange={setFilter("gateway")} />
          {DATES.map(({ name, label }) => (
            <label key={name} className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">{label}</span>
              <Input
                type="date"
                className="w-fit"
                min={(name === "date_to" && value.date_from) || "2000-01-01"}
                max={name === "date_from" ? value.date_to : undefined}
                onChange={({ target }) => {
                  // A half-typed date is out of range until its year is complete.
                  if (target.validity.valid) setFilter(name)(target.value);
                }}
              />
            </label>
          ))}
        </>
      )}
      {Object.values(value).some(Boolean) && (
        <Button
          variant="ghost"
          onClick={() => {
            onChange({});
            setResetCount(resetCount + 1);
          }}
        >
          Clear filters
        </Button>
      )}
    </div>
  );
}
