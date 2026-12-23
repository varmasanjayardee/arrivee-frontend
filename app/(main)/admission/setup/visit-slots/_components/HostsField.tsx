import { useQuery } from "@tanstack/react-query";
import CheckboxField from "@/app/(main)/_components/CheckboxField";
import { staffQueryFn } from "@/lib/api";
import type { StaffFilters } from "@/lib/types";
import { getStaffName } from "../../_components/staff";

export default function HostsField({
  campusId,
  defaultHosts,
}: {
  campusId: string;
  defaultHosts: number[];
}) {
  const filters: StaffFilters = { kind: "counsellor", campus: campusId };
  const { data, error } = useQuery({
    queryKey: ["staff", filters],
    queryFn: () => staffQueryFn(filters),
    enabled: !!campusId,
  });

  return (
    <fieldset>
      <legend className="font-medium">Hosted by</legend>
      <p className="mt-1 mb-2 text-muted-foreground">
        Leave all unticked and any counsellor at the campus can meet the family.
      </p>
      {data?.map((counsellor) => (
        <CheckboxField
          key={counsellor.id}
          name="hosts"
          value={counsellor.id}
          defaultChecked={defaultHosts.includes(counsellor.id)}
          label={getStaffName(counsellor)}
        />
      ))}
      {/* Keeps the saved hosts when the list hasn't loaded. */}
      {!data &&
        defaultHosts.map((id) => (
          <input key={id} type="hidden" name="hosts" value={id} />
        ))}
      {!data?.length && (
        <p role={error ? "alert" : "status"} className="text-muted-foreground">
          {!campusId
            ? "Choose a campus first."
            : (error?.message ??
              (data ? "This campus has no counsellors yet." : "Loading..."))}
        </p>
      )}
    </fieldset>
  );
}
