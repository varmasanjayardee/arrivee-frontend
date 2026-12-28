import type { FormEvent, ReactNode } from "react";
import FormFooter from "@/app/(main)/_components/FormFooter";

// The form with its live preview beside it, or under it on a small screen.
export default function MessageEditor({
  formId,
  error,
  isPending,
  onSubmit,
  submitLabel,
  actions,
  preview,
  children,
}: {
  formId: string;
  error: Error | null;
  isPending: boolean;
  onSubmit: () => void;
  submitLabel?: string;
  actions?: ReactNode;
  preview: ReactNode;
  children: ReactNode;
}) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto border-t lg:flex-row lg:overflow-hidden">
      <div className="flex shrink-0 flex-col lg:min-h-0 lg:w-104 lg:border-r">
        <form
          id={formId}
          noValidate
          onSubmit={handleSubmit}
          className="flex flex-col gap-6 p-4 lg:min-h-0 lg:flex-1 lg:overflow-y-auto"
        >
          {children}
        </form>
        <FormFooter
          formId={formId}
          error={error}
          isPending={isPending}
          label={submitLabel}
        >
          {actions}
        </FormFooter>
      </div>
      {preview}
    </div>
  );
}
