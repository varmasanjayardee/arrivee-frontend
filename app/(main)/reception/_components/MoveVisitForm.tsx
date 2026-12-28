import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import ChoiceField from "@/app/(main)/_components/ChoiceField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import FormLoader from "@/app/(main)/_components/FormLoader";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { moveVisitMutationFn, openSlotsQueryFn } from "@/lib/api";
import type { DeskVisitType } from "@/lib/types";
import { formatCount } from "../../admission/_components/format";
import { formatVisitTime } from "../../gate/_components/visit";

export default function MoveVisitForm({
  visit,
  onSaved,
}: {
  visit: DeskVisitType;
  onSaved: () => void;
}) {
  const [slotError, setSlotError] = useState("");
  const query = useQuery({
    queryKey: ["admissions", "desk", "reception", "slots"],
    queryFn: openSlotsQueryFn,
  });
  const { mutate, isPending, error } = useAdmissionMutation(
    (slot: number) => moveVisitMutationFn(visit.id, slot),
    onSaved,
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const slot = new FormData(event.currentTarget).get("slot");
    setSlotError(slot ? "" : "Pick a time");
    if (slot) mutate(Number(slot));
  }

  return (
    <FormLoader query={query}>
      {(slots) => {
        const others = slots.filter(({ id }) => id !== visit.slot);
        if (others.length === 0) {
          return (
            <p className="px-4 text-muted-foreground">
              No other time has a place left. Ask the school admin to add visit
              slots, then try again.
            </p>
          );
        }
        return (
          <>
            <form
              id="move-visit-form"
              onSubmit={handleSubmit}
              className="min-h-0 flex-1 overflow-y-auto px-4"
            >
              <ChoiceField
                name="slot"
                label="New time"
                error={slotError}
                options={others.map((slot) => ({
                  value: String(slot.id),
                  label: formatVisitTime(`${slot.date}T${slot.start_time}`),
                  hint: `${slot.gate}, ${formatCount(slot.left, "place")} left`,
                }))}
              />
            </form>
            <FormFooter
              formId="move-visit-form"
              label="Move the visit"
              error={error}
              isPending={isPending}
            />
          </>
        );
      }}
    </FormLoader>
  );
}
