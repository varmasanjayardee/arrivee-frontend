import { z } from "zod";
import type { EmailTemplateInput, EmailTemplateType } from "@/lib/types";
import {
  getPlaceholders,
  LEAD_STEP,
  PLACEHOLDERS,
  UNFILLED,
  type MessageStep,
} from "../../_components/message";
import {
  optionalEmail,
  optionalUrl,
  required,
  text,
} from "../../_components/schema";

export function getUnfilled(email: EmailTemplateInput) {
  const used = getPlaceholders(
    [email.subject, email.title, email.body, email.button, ...email.rows].join(
      "\n",
    ),
  );
  return UNFILLED.filter((name) => used.includes(name));
}

export const emailSchema = z
  .object({
    trigger: z.string(),
    after: z.number().max(999, "Use 999 or less"),
    subject: required(255, "Write a subject"),
    section: text(80),
    title: required(200, "Write a heading"),
    body: required(10000, "Write the message"),
    rows: z
      .array(z.string().trim())
      .transform((lines) => lines.filter(Boolean))
      .pipe(
        z
          .array(z.string().max(200, "Keep each line to 200 characters"))
          .max(12, "Use 12 lines or fewer"),
      ),
    button: text(80),
    signoff: text(80),
    team: text(80),
  })
  .superRefine((email, context) => {
    if (email.trigger === "reminder" && email.after < 1) {
      context.addIssue({
        code: "custom",
        path: ["after"],
        message: "A reminder needs a wait, like 24 hours",
      });
    }
    for (const field of [
      "subject",
      "title",
      "body",
      "rows",
      "button",
    ] as const) {
      const unknown = getPlaceholders([email[field]].flat().join("\n")).find(
        (name) => !(name in PLACEHOLDERS) && !UNFILLED.includes(name),
      );
      if (unknown) {
        context.addIssue({
          code: "custom",
          path: [field],
          message: `{${unknown}} isn't a detail Arrivee knows. Pick one from the list`,
        });
      }
    }
  });

export type EmailErrors = Partial<
  Record<keyof z.output<typeof emailSchema>, string[]>
>;

const color = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Use a colour like #1F6FEB");

export const emailBrandSchema = z.object({
  portal: text(200),
  accent: color,
  button: color,
  phone: text(200),
  website: optionalUrl,
  tagline: text(200),
  from_name: text(100),
  reply_to: optionalEmail,
});

export type EmailBrandErrors = Partial<
  Record<keyof z.output<typeof emailBrandSchema>, string[]>
>;

export const createEmail = (step: MessageStep): EmailTemplateInput => {
  const isLead = step.id === LEAD_STEP.id;
  return {
    step_id: step.id,
    on: true,
    trigger: isLead ? "start" : "reminder",
    after: isLead ? 0 : 24,
    unit: "hours",
    subject: "",
    section: isLead ? "" : step.title,
    title: "",
    body: "",
    rows: [],
    button: step.cta,
    signoff: "Warm regards,",
    team: "Admissions Team",
  };
};

// Puts emails in the place of one: itself changed, itself and a copy, or none.
export function replaceEmail(
  templates: EmailTemplateType[],
  id: number,
  emails: EmailTemplateInput[],
): EmailTemplateInput[] {
  const index = templates.findIndex((template) => template.id === id);
  if (index < 0) {
    throw new Error("This email was already deleted. Reload the page.");
  }
  return [
    ...templates.slice(0, index),
    ...emails,
    ...templates.slice(index + 1),
  ];
}
