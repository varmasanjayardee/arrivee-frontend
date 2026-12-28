import CheckboxField from "@/app/(main)/_components/CheckboxField";
import { useLeadOptions } from "@/hooks/use-lead-options";

export default function HostsField({
  campusId,
  defaultHosts,
}: {
  campusId: string;
  defaultHosts: number[];
}) {
  const { data: options, error } = useLeadOptions();
  const data = campusId
    ? options?.counsellors.filter(({ campus }) => String(campus) === campusId)
    : undefined;

  return (
    <fieldset>
      <legend className="text-[0.8125rem] font-semibold">Hosted by</legend>
      <p className="mt-1 mb-2 text-muted-foreground">
        Leave all unticked and any counsellor at the campus can meet the family.
      </p>
      {data?.map((counsellor) => (
        <CheckboxField
          key={counsellor.id}
          name="hosts"
          value={counsellor.id}
          defaultChecked={defaultHosts.includes(counsellor.id)}
          label={counsellor.name}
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
