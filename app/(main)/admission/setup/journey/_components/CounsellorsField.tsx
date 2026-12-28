import { useQuery } from "@tanstack/react-query";
import CheckboxField from "@/app/(main)/_components/CheckboxField";
import { staffQueryFn } from "@/lib/api";
import type { StaffFilters } from "@/lib/types";
import { getStaffName } from "../../_components/staff";

const FILTERS: StaffFilters = { kind: "counsellor" };

export default function CounsellorsField({
  selected,
  onChange,
}: {
  selected: string[];
  onChange: (ids: string[]) => void;
}) {
  const { data, error } = useQuery({
    queryKey: ["staff", FILTERS],
    queryFn: () => staffQueryFn(FILTERS),
  });

  return (
    <fieldset>
      <legend className="text-[0.8125rem] font-semibold">Handled by</legend>
      <p className="mt-1 mb-2 text-muted-foreground">
        Leave all unticked and any counsellor at the family&apos;s campus
        follows up.
      </p>
      {data?.map((counsellor) => {
        const id = String(counsellor.id);
        return (
          <CheckboxField
            key={id}
            label={`${getStaffName(counsellor)}, ${counsellor.campus_name}`}
            checked={selected.includes(id)}
            onChange={({ target }) =>
              onChange(
                target.checked
                  ? [...selected, id]
                  : selected.filter((item) => item !== id),
              )
            }
          />
        );
      })}
      {!data?.length && (
        <p role={error ? "alert" : "status"} className="text-muted-foreground">
          {error?.message ?? (data ? "No counsellors yet." : "Loading...")}
        </p>
      )}
    </fieldset>
  );
}
