import { useState } from "react";
import FormSheetContent from "@/app/(main)/_components/FormSheetContent";
import { Sheet, SheetTrigger } from "@/components/ui/sheet";
import type { EmailType } from "@/lib/types";
import EmailPreview from "./EmailPreview";
import { getEmailTime } from "./EmailStatus";

export default function EmailSheet({ email }: { email: EmailType }) {
  const [isOpen, setIsOpen] = useState(false);
  const subject = email.subject || "Not written yet";

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger className="group/email block max-w-80 min-w-0 cursor-pointer text-left outline-none">
        <span className="block truncate text-sm font-semibold group-hover/email:underline group-focus-visible/email:underline">
          {subject}
        </span>
        <span className="block truncate text-xs text-muted-foreground">
          {[email.step, email.trigger_label].filter(Boolean).join(" · ")}
        </span>
      </SheetTrigger>
      <FormSheetContent
        title={
          email.channel === "whatsapp"
            ? `WhatsApp to ${email.family_name}`
            : subject
        }
        description={`${email.to} · ${getEmailTime(email)}`}
      >
        <EmailPreview
          channel={email.channel}
          emailId={email.id}
          onSent={() => setIsOpen(false)}
        />
      </FormSheetContent>
    </Sheet>
  );
}
