import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import FormField from "@/app/(main)/_components/FormField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import FormLoader from "@/app/(main)/_components/FormLoader";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import {
  emailSetupQueryFn,
  sendEmailMutationFn,
  whatsAppTemplatesQueryFn,
} from "@/lib/api";
import type { MessageChannel } from "@/lib/types";

const isFromTeam = ({ trigger }: { trigger: string }) => trigger === "staff";

export default function SendEmailForm({
  channel,
  familyId,
  childId,
  onSaved,
}: {
  channel: MessageChannel;
  familyId: number;
  childId: number;
  onSaved: () => void;
}) {
  const noun = channel === "whatsapp" ? "a message" : "an email";
  const [isMissing, setIsMissing] = useState(false);
  const emailsQuery = useQuery({
    queryKey: ["email-setup"],
    queryFn: emailSetupQueryFn,
    staleTime: 5 * 60 * 1000,
    enabled: channel === "emails",
    select: ({ templates }) =>
      templates.map(({ id, trigger, subject }) => ({
        id,
        trigger,
        text: subject,
      })),
  });
  // Fresh each time: a message can be approved at any moment.
  const whatsAppQuery = useQuery({
    queryKey: ["whatsapp-templates"],
    queryFn: whatsAppTemplatesQueryFn,
    enabled: channel === "whatsapp",
    select: (templates) =>
      templates
        .filter(({ live_body }) => live_body)
        .map(({ id, trigger, live_body }) => ({
          id,
          trigger,
          text: live_body,
        })),
  });
  const { mutate, isPending, error } = useAdmissionMutation(
    (template: number) =>
      sendEmailMutationFn(channel, {
        family: familyId,
        application: childId,
        template,
      }),
    onSaved,
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const template = Number(new FormData(event.currentTarget).get("template"));
    setIsMissing(!template);
    if (template) mutate(template);
  }

  return (
    <>
      <form
        id="send-email-form"
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4"
      >
        <FormLoader
          query={channel === "whatsapp" ? whatsAppQuery : emailsQuery}
        >
          {(templates) => (
            <FormField
              id="template"
              label={channel === "whatsapp" ? "Message" : "Email"}
              error={isMissing ? `Choose ${noun}` : undefined}
            >
              <OptionSelect
                id="template"
                name="template"
                defaultLabel={`Choose ${noun}`}
                emptyMessage={
                  channel === "whatsapp"
                    ? "No approved messages yet."
                    : "No emails are set up yet."
                }
                isInvalid={isMissing}
                options={[
                  ...templates.filter(isFromTeam),
                  ...templates.filter((template) => !isFromTeam(template)),
                ].map((template) => ({
                  value: String(template.id),
                  label: `${template.text}${isFromTeam(template) ? " (sent by the team)" : ""}`,
                }))}
              />
            </FormField>
          )}
        </FormLoader>
      </form>
      <FormFooter
        formId="send-email-form"
        error={error}
        isPending={isPending}
        label="Send now"
      />
    </>
  );
}
