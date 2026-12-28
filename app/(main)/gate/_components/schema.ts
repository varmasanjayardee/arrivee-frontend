import { z } from "zod";

export const partySize = z.coerce
  .number<string>()
  .int("Enter a whole number")
  .min(1, "Enter 1 or more")
  .max(50, "Enter 50 or less");

export const optionalId = z
  .string()
  .default("")
  .transform((value) => (value ? Number(value) : null));
