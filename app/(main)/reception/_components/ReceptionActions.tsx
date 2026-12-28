import { Bell, CalendarDays, Pencil, UserCheck } from "lucide-react";
import SheetButton from "@/app/(main)/_components/SheetButton";
import { Button } from "@/components/ui/button";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { alertHostMutationFn, hostMetMutationFn } from "@/lib/api";
import type { DeskVisitType } from "@/lib/types";
import { formatVisitTime } from "../../gate/_components/visit";
import EditVisitForm from "./EditVisitForm";
import MoveVisitForm from "./MoveVisitForm";

export default function ReceptionActions({
  visit,
  canEdit = false,
}: {
  visit: DeskVisitType;
  canEdit?: boolean;
}) {
  const met = useAdmissionMutation(() => hostMetMutationFn(visit.id));
  const alert = useAdmissionMutation(() => alertHostMutationFn(visit.id));
  const isWaiting = visit.status === "checked_in" && !visit.met_at;
  const isBooked = ["pending", "expected"].includes(visit.status);
  const error = met.error ?? alert.error;

  return (
    <>
      {isWaiting && (
        <Button
          size="sm"
          variant="outline"
          disabled={met.isPending}
          onClick={() => met.mutate()}
        >
          <UserCheck />
          Host came
        </Button>
      )}
      {isWaiting && visit.host && (
        <Button
          size="sm"
          variant="outline"
          disabled={alert.isPending}
          onClick={() => alert.mutate()}
        >
          <Bell />
          {visit.host_alerted_at ? "Alert host again" : "Alert host"}
        </Button>
      )}
      {canEdit && isBooked && visit.slot && (
        <SheetButton
          size="sm"
          variant="outline"
          title="Move the visit"
          description={`Now ${formatVisitTime(visit.expected_at)}. Pick another time with a place left.`}
          label={
            <>
              <CalendarDays />
              Move visit
            </>
          }
        >
          {(close) => <MoveVisitForm visit={visit} onSaved={close} />}
        </SheetButton>
      )}
      {canEdit && (isBooked || visit.status === "checked_in") && (
        <SheetButton
          size="sm"
          variant="ghost"
          title="Edit the visit"
          description={`${visit.name}, pass ${visit.pass_code}`}
          label={
            <>
              <Pencil />
              Edit
            </>
          }
        >
          {(close) => <EditVisitForm visit={visit} onSaved={close} />}
        </SheetButton>
      )}
      {alert.isSuccess && (
        <p role="status" className="w-full text-xs text-success">
          {visit.host_name} has been emailed.
        </p>
      )}
      {error && (
        <p role="alert" className="w-full text-xs text-destructive">
          {error.message}
        </p>
      )}
    </>
  );
}
