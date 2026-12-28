import { useState, type FormEvent } from "react";
import { CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SheetFooter } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { reviewFeePaymentMutationFn } from "@/lib/api";

type Review = { decision: "approve" | "reject"; note: string };

export default function ReviewFooter({
  paymentId,
  isPending: isWaiting,
}: {
  paymentId: number;
  isPending: boolean;
}) {
  const [isRejecting, setIsRejecting] = useState(false);
  const { mutate, isPending, isSuccess, variables, error } =
    useAdmissionMutation(({ decision, note }: Review) =>
      reviewFeePaymentMutationFn(paymentId, decision, note),
    );

  function handleReject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const note = String(new FormData(event.currentTarget).get("note")).trim();
    if (note) mutate({ decision: "reject", note });
  }

  if (!isWaiting && !isSuccess) return null;
  return (
    <SheetFooter className="border-t px-6 py-4">
      {error && (
        <p role="alert" className="text-destructive">
          {error.message}
        </p>
      )}
      {isSuccess && (
        <p
          role="status"
          className="flex items-center justify-center gap-2 font-semibold text-success"
        >
          <CircleCheck className="size-4" />
          {variables.decision === "approve"
            ? "Approved. The family moves to their next step."
            : "Rejected. The family can pay again."}
        </p>
      )}
      {!isSuccess && isRejecting && (
        <form onSubmit={handleReject} className="flex flex-col gap-3">
          <label htmlFor="note" className="card-label">
            Why it is rejected
          </label>
          <Textarea
            id="note"
            name="note"
            required
            autoFocus
            maxLength={500}
            placeholder="The family sees this, e.g. the amount doesn't match the fee"
          />
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={isPending}
              onClick={() => setIsRejecting(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="destructive"
              size="lg"
              className="flex-1"
              disabled={isPending}
            >
              {isPending ? "Rejecting..." : "Reject receipt"}
            </Button>
          </div>
        </form>
      )}
      {!isSuccess && !isRejecting && (
        <div className="flex gap-3">
          <Button
            variant="outline"
            size="lg"
            className="text-destructive"
            disabled={isPending}
            onClick={() => setIsRejecting(true)}
          >
            Reject
          </Button>
          <Button
            size="lg"
            className="flex-1"
            disabled={isPending}
            onClick={() => mutate({ decision: "approve", note: "" })}
          >
            {isPending ? "Approving..." : "Approve payment"}
          </Button>
        </div>
      )}
    </SheetFooter>
  );
}
