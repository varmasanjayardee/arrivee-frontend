import { z } from "zod";
import type { WhatsAppInput, WhatsAppTemplateType } from "@/lib/types";
import {
  getPlaceholders,
  LEAD_STEP,
  PLACEHOLDERS,
  type MessageStep,
} from "../../_components/message";
import { required } from "../../_components/schema";

export const WHATSAPP_KEY = ["whatsapp-templates"];

export const whatsAppSchema = z
  .object({
    trigger: z.string(),
    after: z.number().max(999, "Use 999 or less"),
    body: required(1024, "Write the message"),
  })
  .superRefine(({ trigger, after, body }, context) => {
    if (trigger === "reminder" && after < 1) {
      context.addIssue({
        code: "custom",
        path: ["after"],
        message: "A reminder needs a wait, like 24 hours",
      });
    }
    const unknown = getPlaceholders(body).find(
      (name) => !(name in PLACEHOLDERS),
    );
    if (unknown) {
      context.addIssue({
        code: "custom",
        path: ["body"],
        message: `{${unknown}} isn't a detail a message can fill in. Pick one from the list`,
      });
    } else if (/^\s*\{|\}\s*$/.test(body)) {
      context.addIssue({
        code: "custom",
        path: ["body"],
        message: "Start and end with your own words, not a {detail}",
      });
    } else if (/\}\s*\{/.test(body)) {
      context.addIssue({
        code: "custom",
        path: ["body"],
        message: "Put some words between two {details}",
      });
    }
  });

export type WhatsAppErrors = Partial<
  Record<keyof z.output<typeof whatsAppSchema>, string[]>
>;

export const createWhatsApp = (
  step: MessageStep,
): Omit<WhatsAppInput, "submit"> => {
  const isLead = step.id === LEAD_STEP.id;
  return {
    step_id: step.id,
    on: true,
    trigger: isLead ? "start" : "reminder",
    after: isLead ? 0 : 24,
    unit: "hours",
    body: "Dear {parent name},\n\n\n\nRegards, {school} admissions",
  };
};

export const STATUS_VARIANTS = {
  draft: "secondary",
  pending: "warning",
  approved: "success",
  rejected: "destructive",
} as const;

export const isSending = ({ on, live_body }: WhatsAppTemplateType) =>
  on && !!live_body;
