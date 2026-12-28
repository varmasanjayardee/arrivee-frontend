import { useState, type ComponentProps } from "react";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import FormField from "@/app/(main)/_components/FormField";
import { Input } from "@/components/ui/input";
import type { EmailBrandType, EmailTemplateInput } from "@/lib/types";
import ColorField from "../../_components/ColorField";
import MessageEditor from "../../_components/MessageEditor";
import SettingsGroup from "../../journey/_components/SettingsGroup";
import { emailBrandSchema, type EmailBrandErrors } from "./email";
import EmailPreview from "./EmailPreview";
import { useSaveEmails } from "./use-save-emails";

export default function EmailBrandForm({
  brand,
  sample,
  onClose,
}: {
  brand: EmailBrandType;
  sample: EmailTemplateInput;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(brand);
  const [errors, setErrors] = useState<EmailBrandErrors>({});
  const saveEmails = useSaveEmails();
  const { mutate, isPending, error } = useMutation({
    mutationFn: (changed: EmailBrandType) =>
      saveEmails(({ templates }) => ({ templates, brand: changed })),
    onSuccess: onClose,
  });

  function getFieldProps(name: keyof EmailBrandType, label: string) {
    return {
      id: `email-brand-${name}`,
      label,
      value: draft[name],
      error: errors[name]?.[0],
      onChange: (value: string) => setDraft({ ...draft, [name]: value }),
    };
  }

  function renderInput(
    name: keyof EmailBrandType,
    label: string,
    props?: Pick<ComponentProps<typeof Input>, "type" | "placeholder">,
  ) {
    const { id, value, error, onChange } = getFieldProps(name, label);
    return (
      <FormField id={id} label={label} error={error}>
        <Input
          id={id}
          value={value}
          autoComplete="off"
          aria-invalid={!!error}
          aria-describedby={`${id}-error`}
          onChange={(event) => onChange(event.target.value)}
          {...props}
        />
      </FormField>
    );
  }

  function handleSubmit() {
    const result = emailBrandSchema.safeParse(draft);
    setErrors(result.success ? {} : z.flattenError(result.error).fieldErrors);
    if (result.success) mutate(result.data);
  }

  return (
    <MessageEditor
      formId="email-brand-form"
      error={error}
      isPending={isPending}
      onSubmit={handleSubmit}
      preview={<EmailPreview email={sample} brand={draft} />}
    >
      <SettingsGroup title="Look">
        <p className="text-muted-foreground">
          Emails show your school&apos;s name at the top.
        </p>
        <ColorField {...getFieldProps("accent", "Bar and label colour")} />
        <ColorField {...getFieldProps("button", "Button colour")} />
        <p className="text-muted-foreground">
          Use a dark colour so the white button text stays readable.
        </p>
        {renderInput("portal", "Label before each section")}
      </SettingsGroup>
      <SettingsGroup title="Sender">
        {renderInput("from_name", "From name", {
          placeholder: "Admissions Team",
        })}
        {renderInput("reply_to", "Replies go to", {
          type: "email",
          placeholder: "admissions@school.org",
        })}
        <p className="text-muted-foreground">
          Emails are sent from Arrivee&apos;s address so they reach inboxes. A
          family&apos;s reply comes to you.
        </p>
      </SettingsGroup>
      <SettingsGroup title="Footer">
        {renderInput("phone", "Help line", {
          type: "tel",
          placeholder: "1800 102 7333",
        })}
        {renderInput("website", "Website", {
          type: "url",
          placeholder: "https://school.org",
        })}
        {renderInput("tagline", "Last line", {
          placeholder: "Your school's name or motto",
        })}
      </SettingsGroup>
    </MessageEditor>
  );
}
