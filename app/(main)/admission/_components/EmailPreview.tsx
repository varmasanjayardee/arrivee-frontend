import type { FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import FormFooter from "@/app/(main)/_components/FormFooter";
import FormLoader from "@/app/(main)/_components/FormLoader";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { emailQueryFn, resendEmailMutationFn } from "@/lib/api";
import type { MessageChannel } from "@/lib/types";
import EmailStatus from "./EmailStatus";

export default function EmailPreview({
  channel,
  emailId,
  onSent,
}: {
  channel: MessageChannel;
  emailId: number;
  onSent: () => void;
}) {
  const query = useQuery({
    queryKey: ["admissions", "email", channel, emailId],
    queryFn: () => emailQueryFn(channel, emailId),
  });
  const { mutate, isPending, error } = useAdmissionMutation(
    () => resendEmailMutationFn(channel, emailId),
    onSent,
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    mutate();
  }

  return (
    <FormLoader query={query}>
      {(email) => (
        <>
          <form
            id="email-form"
            onSubmit={handleSubmit}
            className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4"
          >
            <div className="flex flex-wrap items-center gap-2">
              <EmailStatus email={email} />
              <span className="text-muted-foreground">
                {[email.trigger_label, email.sent_by]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </div>
            {email.error && <p className="text-destructive">{email.error}</p>}
            {email.html ? (
              // An empty sandbox blocks scripts: the email holds text that families typed.
              <iframe
                title="The email"
                sandbox=""
                srcDoc={email.html}
                className="min-h-96 w-full flex-1 rounded-lg border bg-white"
              />
            ) : channel === "whatsapp" && email.status === "sent" ? (
              <p className="w-fit max-w-[90%] rounded-2xl rounded-bl-sm bg-muted px-3 py-2 whitespace-pre-wrap wrap-anywhere">
                {email.subject}
              </p>
            ) : (
              <p className="text-muted-foreground">
                Not sent yet, so there is nothing to show. It is written when it
                goes, with the family&apos;s details at that moment.
              </p>
            )}
          </form>
          <FormFooter
            formId="email-form"
            error={error}
            isPending={isPending}
            label="Send it again"
          />
        </>
      )}
    </FormLoader>
  );
}
