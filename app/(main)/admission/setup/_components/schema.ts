import { z } from "zod";

export const text = (max: number) =>
  z.string().trim().max(max, `Use ${max} characters or fewer`);

export const required = (max: number, message: string) =>
  text(max).min(1, message);

export const optionalEmail = z
  .string()
  .trim()
  .pipe(
    z.union([
      z.literal(""),
      z.email("Enter an email address, like name@school.org"),
    ]),
  );

export const optionalUrl = z
  .string()
  .trim()
  .pipe(
    z.union([
      z.literal(""),
      z
        .url({
          protocol: /^https?$/,
          error: "Enter a full link that starts with https://",
        })
        .max(200, "Use a link of 200 characters or fewer"),
    ]),
  );

export const requiredEmail = z
  .string()
  .trim()
  .pipe(z.email("Enter an email address, like name@school.org"));

export const mobileNumber = z
  .string()
  .transform((value) => value.replace(/[\s-]/g, ""))
  .pipe(z.string().regex(/^\+?\d{10,13}$/, "Enter a 10-digit mobile number"));
