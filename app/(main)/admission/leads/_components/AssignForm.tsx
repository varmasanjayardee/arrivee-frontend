import type { FormEvent } from "react";
import FormField from "@/app/(main)/_components/FormField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import FormLoader from "@/app/(main)/_components/FormLoader";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import { Button } from "@/components/ui/button";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { useLeadOptions } from "@/hooks/use-lead-options";
import { assignLeadsMutationFn } from "@/lib/api";
import type { LeadFamilyType } from "@/lib/types";
import { formatCount } from "../../_components/format";

export default function AssignForm({
  families,
  onSaved,
}: {
  families: LeadFamilyType[];
  onSaved: () => void;
}) {
  const query = useLeadOptions();
  const { mutate, data, isPending, error } = useAdmissionMutation(
    (counsellor: number | null) =>
      assignLeadsMutationFn(
        families.map(({ id }) => id),
        counsellor,
      ),
    ({ skipped }) => {
      if (!skipped.length) onSaved();
    },
  );
  const campuses = [
    ...new Set(families.map(({ campus }) => campus).filter(Boolean)),
  ];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const counsellor = new FormData(event.currentTarget).get("counsellor");
    mutate(counsellor ? Number(counsellor) : null);
  }

  if (data?.skipped.length) {
    return (
      <div className="flex flex-col items-start gap-4 px-4">
        <p role="status">
          {data.moved} assigned. Not assigned: {data.skipped.join(", ")}.
        </p>
        <Button onClick={onSaved}>Done</Button>
      </div>
    );
  }

  return (
    <>
      <form
        id="assign-form"
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4"
      >
        <FormLoader query={query}>
          {({ counsellors }) => (
            <FormField id="counsellor" label="Counsellor">
              <OptionSelect
                id="counsellor"
                name="counsellor"
                options={[
                  {
                    value: "",
                    label: "Share out automatically (unassigned only)",
                  },
                  ...counsellors
                    .filter(
                      ({ campus }) =>
                        !campuses.length ||
                        (campuses.length === 1 && campuses[0] === campus),
                    )
                    .map(({ id, name, campus_name, open_leads }) => ({
                      value: String(id),
                      label: `${name}, ${campus_name}: ${formatCount(open_leads, "open lead")}`,
                    })),
                ]}
              />
            </FormField>
          )}
        </FormLoader>
        {campuses.length > 1 && (
          <p className="text-warning">
            These leads are at different campuses. Tick leads from one campus to
            choose a counsellor.
          </p>
        )}
      </form>
      <FormFooter
        formId="assign-form"
        error={error}
        isPending={isPending}
        label="Assign"
      />
    </>
  );
}
