import { Button } from "@/components/ui/button";
import { SheetFooter } from "@/components/ui/sheet";

export default function FormFooter({
  formId,
  error,
  isPending,
}: {
  formId: string;
  error: Error | null;
  isPending: boolean;
}) {
  return (
    <SheetFooter>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error.message}
        </p>
      )}
      <Button type="submit" form={formId} disabled={isPending}>
        {isPending ? "Saving..." : "Save"}
      </Button>
    </SheetFooter>
  );
}
