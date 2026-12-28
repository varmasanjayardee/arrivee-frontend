import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { SheetFooter } from "@/components/ui/sheet";

export default function FormFooter({
  formId,
  error,
  isPending,
  label = "Save",
  pendingLabel = "Saving...",
  children,
}: {
  formId: string;
  error: Error | null;
  isPending: boolean;
  label?: string;
  pendingLabel?: string;
  children?: ReactNode;
}) {
  return (
    <SheetFooter>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error.message}
        </p>
      )}
      <Button type="submit" form={formId} disabled={isPending}>
        {isPending ? pendingLabel : label}
      </Button>
      {children}
    </SheetFooter>
  );
}
