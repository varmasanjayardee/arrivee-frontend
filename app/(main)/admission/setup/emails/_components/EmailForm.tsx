import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Copy } from "lucide-react";
import { z } from "zod";
import DeleteButton from "@/app/(main)/_components/DeleteButton";
import FormField from "@/app/(main)/_components/FormField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type {
  EmailBrandType,
  EmailTemplateInput,
  EmailTemplateType,
} from "@/lib/types";
import BodyField from "../../_components/BodyField";
import type { MessageStep } from "../../_components/message";
import MessageEditor from "../../_components/MessageEditor";
import WhenFields from "../../_components/WhenFields";
import SettingsGroup from "../../journey/_components/SettingsGroup";
import {
  createEmail,
  emailSchema,
  replaceEmail,
  type EmailErrors,
} from "./email";
import EmailPreview from "./EmailPreview";
import { useSaveEmails } from "./use-save-emails";

type TextField =
  "subject" | "section" | "title" | "button" | "signoff" | "team";

export default function EmailForm({
  step,
  email,
  brand,
  onOpen,
  onClose,
}: {
  step: MessageStep;
  email?: EmailTemplateType;
  brand: EmailBrandType;
  onOpen: (id: number) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<EmailTemplateInput>(
    () => email ?? createEmail(step),
  );
  const [errors, setErrors] = useState<EmailErrors>({});
  const saveEmails = useSaveEmails();
  const save = useMutation({
    mutationFn: (changed: EmailTemplateInput) =>
      saveEmails(({ templates }) => ({
        templates: email
          ? replaceEmail(templates, email.id, [changed])
          : [...templates, changed],
      })),
    onSuccess: onClose,
  });
  const duplicate = useMutation({
    mutationFn: (original: EmailTemplateType) =>
      saveEmails(({ templates }) => ({
        templates: replaceEmail(templates, original.id, [
          original,
          {
            ...original,
            id: undefined,
            subject: `${original.subject.slice(0, 240)} (copy)`,
          },
        ]),
      })),
    onSuccess: ({ templates }, { id }) => {
      const index = templates.findIndex((template) => template.id === id);
      onOpen(templates[index + 1].id);
    },
  });
  const isChanged = JSON.stringify(draft) !== JSON.stringify(email);

  function change(changes: Partial<EmailTemplateInput>) {
    setDraft({ ...draft, ...changes });
  }

  function handleSubmit() {
    const result = emailSchema.safeParse(draft);
    setErrors(result.success ? {} : z.flattenError(result.error).fieldErrors);
    if (result.success) {
      save.mutate({ ...draft, ...result.data, trigger: draft.trigger });
    }
  }

  function renderInput(name: TextField, label: string, placeholder?: string) {
    const id = `email-${name}`;
    return (
      <FormField id={id} label={label} error={errors[name]?.[0]}>
        <Input
          id={id}
          value={draft[name]}
          placeholder={placeholder}
          autoComplete="off"
          aria-invalid={!!errors[name]}
          aria-describedby={`${id}-error`}
          onChange={(event) => change({ [name]: event.target.value })}
        />
      </FormField>
    );
  }

  return (
    <MessageEditor
      formId="email-form"
      error={save.error}
      isPending={save.isPending}
      onSubmit={handleSubmit}
      preview={<EmailPreview email={draft} brand={brand} />}
    >
      <WhenFields
        noun="email"
        timing={draft}
        error={errors.after?.[0]}
        onChange={change}
      />

      <SettingsGroup title="Message">
        {renderInput("subject", "Subject")}
        {renderInput("section", "Label above the heading", "School visit")}
        {renderInput("title", "Heading")}
        <BodyField
          id="email-body"
          value={draft.body}
          error={errors.body?.[0]}
          context={{
            channel: "emails",
            step_id: step.id,
            step: step.title,
            trigger: draft.trigger,
          }}
          onChange={(body) => change({ body })}
          onUse={change}
        >
          Starts with “Dear parent name,”. Leave a blank line between
          paragraphs. Wrap words in **two stars** to make them bold.
        </BodyField>
      </SettingsGroup>

      <SettingsGroup title="Summary box and button">
        <FormField
          id="email-rows"
          label="Summary box, one line each: label | value"
          error={errors.rows?.[0]}
        >
          <Textarea
            id="email-rows"
            value={draft.rows.join("\n")}
            placeholder={"Date | {visit date}\nTime | {visit time}"}
            aria-invalid={!!errors.rows}
            aria-describedby="email-rows-error"
            onChange={(event) =>
              change({
                rows: event.target.value ? event.target.value.split("\n") : [],
              })
            }
          />
        </FormField>
        {renderInput("button", "Button", "No button")}
        <p className="text-muted-foreground">
          The button opens the family&apos;s portal.
        </p>
      </SettingsGroup>

      <SettingsGroup title="Sign-off">
        {renderInput("signoff", "Closing", "Warm regards,")}
        {renderInput("team", "Signed by", "Admissions Team")}
        <p className="text-muted-foreground">The campus name goes under it.</p>
      </SettingsGroup>

      {email && (
        <SettingsGroup title="This email">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isChanged || duplicate.isPending}
              onClick={() => duplicate.mutate(email)}
            >
              <Copy />
              {duplicate.isPending ? "Duplicating..." : "Duplicate"}
            </Button>
            <DeleteButton
              name="email"
              showName
              description="Families stop getting it. Copies already sent stay in Messages to families."
              mutationFn={async () => {
                await saveEmails(({ templates }) => ({
                  templates: replaceEmail(templates, email.id, []),
                }));
              }}
              onDeleted={async () => onClose()}
            />
          </div>
          {isChanged && (
            <p className="text-muted-foreground">
              Save your changes to duplicate this email.
            </p>
          )}
          {duplicate.error && (
            <p role="alert" className="text-destructive">
              {duplicate.error.message}
            </p>
          )}
        </SettingsGroup>
      )}
    </MessageEditor>
  );
}
