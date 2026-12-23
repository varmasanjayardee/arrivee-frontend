import type { ComponentProps, ReactNode } from "react";
import SheetButton from "@/app/(main)/_components/SheetButton";
import type { Button } from "@/components/ui/button";
import RemarkForm, { type RemarkApplication } from "./RemarkForm";

export default function RemarkButton({
  application,
  label,
  ...props
}: Omit<ComponentProps<typeof Button>, "title" | "children"> & {
  application: RemarkApplication;
  label: ReactNode;
}) {
  return (
    <SheetButton
      title="Remark"
      description={`${application.child_name || application.reference}. Only staff see it.`}
      label={label}
      {...props}
    >
      {(close) => <RemarkForm application={application} onSaved={close} />}
    </SheetButton>
  );
}
