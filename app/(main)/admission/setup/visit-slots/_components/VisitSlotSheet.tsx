import FormSheet from "@/app/(main)/_components/FormSheet";
import type { VisitSlotType } from "@/lib/types";
import VisitSlotForm from "./VisitSlotForm";
import { getSlotName } from "./time";

export default function VisitSlotSheet({ slot }: { slot?: VisitSlotType }) {
  return (
    <FormSheet
      label={slot ? "visit slot" : "visit slots"}
      editName={slot && getSlotName(slot)}
      description={
        slot
          ? `${slot.campus_name}, ${slot.booked} of ${slot.capacity} places booked. Families already booked keep their place.`
          : "Every date gets a slot at every time."
      }
    >
      {(close) => <VisitSlotForm slot={slot} onSaved={close} />}
    </FormSheet>
  );
}
