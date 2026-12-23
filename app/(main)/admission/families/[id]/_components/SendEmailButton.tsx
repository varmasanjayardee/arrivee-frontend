import { Send } from "lucide-react";
import SheetButton from "@/app/(main)/_components/SheetButton";
import SendEmailForm from "./SendEmailForm";

export default function SendEmailButton({
  familyId,
  childId,
}: {
  familyId: number;
  childId: number;
}) {
  return (
    <SheetButton
      title="Send an email"
      description="It goes now, filled in with this family's details."
      variant="outline"
      label={
        <>
          <Send />
          Send an email
        </>
      }
    >
      {(close) => (
        <SendEmailForm familyId={familyId} childId={childId} onSaved={close} />
      )}
    </SheetButton>
  );
}
