import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";

type Review = { isApproved: boolean; note: string };

export default function ReviewActions({
  rejectLabel,
  noteLabel,
  canReject = true,
  mutationFn,
}: {
  rejectLabel: string;
  noteLabel: string;
  canReject?: boolean;
  mutationFn: (review: Review) => Promise<void>;
}) {
  const [isRejecting, setIsRejecting] = useState(false);
  const { mutate, isPending, error } = useAdmissionMutation(mutationFn, () =>
    setIsRejecting(false),
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const note = String(new FormData(event.currentTarget).get("note")).trim();
    if (note) mutate({ isApproved: false, note });
  }

  return (
    <div className="flex flex-col items-end gap-2">
      {isRejecting ? (
        <form onSubmit={handleSubmit} className="flex flex-wrap gap-2">
          <Input
            name="note"
            required
            autoFocus
            maxLength={300}
            aria-label={noteLabel}
            placeholder={noteLabel}
            className="w-72"
          />
          <Button type="submit" variant="destructive" disabled={isPending}>
            Send
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => setIsRejecting(false)}
          >
            Cancel
          </Button>
        </form>
      ) : (
        <div className="flex gap-2">
          <Button
            size="sm"
            disabled={isPending}
            onClick={() => mutate({ isApproved: true, note: "" })}
          >
            Approve
          </Button>
          {canReject && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setIsRejecting(true)}
            >
              {rejectLabel}
            </Button>
          )}
        </div>
      )}
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error.message}
        </p>
      )}
    </div>
  );
}
