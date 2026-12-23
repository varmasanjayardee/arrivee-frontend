import { z } from "zod";
import { optionalEmail, optionalUrl, text } from "../../_components/schema";

const color = z
  .string()
  .trim()
  .regex(/^(#[0-9a-fA-F]{6})?$/, "Use a colour like #1F6FEB");

export const brandSchema = z.object({
  logo_key: z.string(),
  hero_image_key: z.string(),
  primary: color,
  accent: color,
  font: z.string(),
  login_title: text(120),
  login_intro: z.string().trim(),
  login_highlights: z
    .array(z.string().trim())
    .transform((lines) => lines.filter(Boolean))
    .pipe(
      z
        .array(z.string().max(80, "Keep each line to 80 characters or fewer"))
        .max(6, "Use 6 lines or fewer"),
    ),
  help_phone: text(20),
  help_email: optionalEmail,
  website: optionalUrl,
  footer_text: text(300),
  privacy_url: optionalUrl,
  email_from_name: text(100),
  reply_to: optionalEmail,
});

export const schoolBrandSchema = brandSchema
  .extend({
    subdomain: z
      .string()
      .nullable()
      .transform((value) => value || null)
      .pipe(
        z
          .string()
          .regex(
            /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/,
            "Use 3 to 40 lowercase letters, numbers or hyphens, like green-valley",
          )
          .nullable(),
      ),
    is_subdomain: z.boolean(),
  })
  .refine((data) => data.subdomain || !data.is_subdomain, {
    message: "Choose a subdomain first, or turn it off",
    path: ["subdomain"],
  });

export type BrandErrors = Partial<
  Record<keyof z.output<typeof schoolBrandSchema>, string[]>
>;
