import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import FormLoader from "@/app/(main)/_components/FormLoader";
import SegmentedControl from "@/app/(main)/_components/SegmentedControl";
import { familyEmailsQueryFn } from "@/lib/api";
import type { MessageChannel } from "@/lib/types";
import EmailSheet from "../../../_components/EmailSheet";
import EmailStatus, {
  getEmailTime,
  MESSAGE_CHANNELS,
} from "../../../_components/EmailStatus";
import Section from "../../../_components/Section";
import SendEmailButton from "./SendEmailButton";

export default function FamilyEmails({
  familyId,
  childId,
}: {
  familyId: number;
  childId: number;
}) {
  const [channel, setChannel] = useState<MessageChannel>("emails");
  const query = useQuery({
    queryKey: ["admissions", "family-emails", channel, familyId],
    queryFn: () => familyEmailsQueryFn(channel, familyId),
    select: (emails) =>
      emails.filter(
        ({ application }) => !application || application === childId,
      ),
    refetchInterval: 30 * 1000,
  });

  return (
    <Section
      title="Messages"
      action={
        <SendEmailButton
          key={channel}
          channel={channel}
          familyId={familyId}
          childId={childId}
        />
      }
    >
      <SegmentedControl
        label="Emails or WhatsApp"
        options={MESSAGE_CHANNELS}
        value={channel}
        onChange={(value) => setChannel(value as MessageChannel)}
      />
      <FormLoader query={query}>
        {(emails) => (
          <>
            {emails.length === 0 && (
              <p className="text-muted-foreground">
                Nothing yet. Messages go out as the family moves through the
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
