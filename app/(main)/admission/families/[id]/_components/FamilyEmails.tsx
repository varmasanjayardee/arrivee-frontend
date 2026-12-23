import { useQuery } from "@tanstack/react-query";
import { Send } from "lucide-react";
import FormLoader from "@/app/(main)/_components/FormLoader";
import SheetButton from "@/app/(main)/_components/SheetButton";
import { familyEmailsQueryFn } from "@/lib/api";
import EmailSheet from "../../../_components/EmailSheet";
import EmailStatus, { getEmailTime } from "../../../_components/EmailStatus";
import Section from "../../../_components/Section";
import SendEmailForm from "./SendEmailForm";

export default function FamilyEmails({
  familyId,
  childId,
}: {
  familyId: number;
  childId: number;
}) {
  const query = useQuery({
    queryKey: ["admissions", "family-emails", familyId],
    queryFn: () => familyEmailsQueryFn(familyId),
    select: (emails) =>
      emails.filter(
        ({ application }) => !application || application === childId,
      ),
    refetchInterval: 30 * 1000,
  });

  return (
    <Section
      title="Emails"
      action={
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
            <SendEmailForm
              familyId={familyId}
              childId={childId}
              onSaved={close}
            />
          )}
        </SheetButton>
      }
    >
      <FormLoader query={query}>
        {(emails) => (
          <>
            {emails.length === 0 && (
              <p className="text-muted-foreground">
                No emails yet. They go out as the family moves through the
                journey.
              </p>
            )}
            <ul className="flex flex-col divide-y empty:hidden">
              {emails.map((email) => (
                <li
                  key={email.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <EmailSheet email={email} />
                    <p className="text-xs text-muted-foreground">
                      {email.error}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <EmailStatus email={email} />
                    <span className="text-xs text-muted-foreground">
                      {getEmailTime(email)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </FormLoader>
    </Section>
  );
}
