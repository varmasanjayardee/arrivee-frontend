import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import FormField from "@/app/(main)/_components/FormField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import FormLoader from "@/app/(main)/_components/FormLoader";
import OptionSelect from "@/app/(main)/_components/OptionSelect";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { emailTemplatesQueryFn, sendEmailMutationFn } from "@/lib/api";

const isFromTeam = ({ trigger }: { trigger: string }) => trigger === "staff";

export default function SendEmailForm({
  familyId,
  childId,
  onSaved,
}: {
  familyId: number;
  childId: number;
  onSaved: () => void;
}) {
  const [isMissing, setIsMissing] = useState(false);
  const query = useQuery({
    queryKey: ["email-templates"],
    queryFn: emailTemplatesQueryFn,
    staleTime: 5 * 60 * 1000,
  });
  const { mutate, isPending, error } = useAdmissionMutation(
    (template: number) =>
      sendEmailMutationFn({ family: familyId, application: childId, template }),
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
        <FormLoader query={query}>
          {(templates) => (
            <FormField
              id="template"
              label="Email"
              error={isMissing ? "Choose an email" : undefined}
            >
              <OptionSelect
                id="template"
                name="template"
                defaultLabel="Choose an email"
                emptyMessage="No emails are set up yet."
                isInvalid={isMissing}
                options={[
                  ...templates.filter(isFromTeam),
                  ...templates.filter((template) => !isFromTeam(template)),
                ].map((template) => ({
                  value: String(template.id),
                  label: `${template.subject}${isFromTeam(template) ? " (sent by the team)" : ""}`,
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
