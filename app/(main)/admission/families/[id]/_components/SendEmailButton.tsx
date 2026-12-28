import { Send } from "lucide-react";
import SheetButton from "@/app/(main)/_components/SheetButton";
import type { MessageChannel } from "@/lib/types";
import SendEmailForm from "./SendEmailForm";

export default function SendEmailButton({
  channel = "emails",
  familyId,
  childId,
}: {
  channel?: MessageChannel;
  familyId: number;
  childId: number;
}) {
  const label = channel === "whatsapp" ? "Send a WhatsApp" : "Send an email";

  return (
    <SheetButton
      title={label}
      description="It goes now, filled in with this family's details."
      variant="outline"
      label={
        <>
          <Send />
          {label}
        </>
      }
    >
      {(close) => (
        <SendEmailForm
          channel={channel}
          familyId={familyId}
          childId={childId}
          onSaved={close}
        />
      )}
    </SheetButton>
  );
}
