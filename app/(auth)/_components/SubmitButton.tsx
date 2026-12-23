import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SubmitButton({
  label,
  pendingLabel,
  isPending = false,
}: {
  label: string;
  pendingLabel?: string;
  isPending?: boolean;
}) {
  return (
    <Button
      type="submit"
      disabled={isPending}
      className="mt-2 h-14 w-full gap-2 text-base shadow-[0_6px_16px_-6px_color-mix(in_oklab,var(--primary)_45%,transparent)]"
    >
      {isPending && <LoaderCircle className="size-5 animate-spin" />}
      {isPending ? pendingLabel : label}
    </Button>
  );
}
