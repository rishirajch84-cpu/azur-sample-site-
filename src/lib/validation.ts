import { z } from "zod";
import { cleanLine, cleanText } from "./security";
import { isValidVehicleSlug } from "@/data/vehicles";

const emptyToUndef = (v: unknown) => (v === "" || v === null ? undefined : v);

export const optional = <T extends z.ZodTypeAny>(s: T) => z.preprocess(emptyToUndef, s.optional());

export const nameField = z
  .string()
  .transform(cleanLine)
  .pipe(z.string().min(2, "Name is too short").max(100, "Name is too long"));

export const emailField = z
  .string()
  .transform((s) => cleanLine(s).toLowerCase())
  .pipe(z.string().email("Enter a valid email address").max(254));

export const phoneField = z
  .string()
  .transform(cleanLine)
  .pipe(z.string().regex(/^\+?[0-9\s\-()]{7,20}$/, "Enter a valid phone number"));

export const shortText = (max: number) => z.string().transform(cleanLine).pipe(z.string().min(1).max(max));

export const longText = (min: number, max: number) =>
  z.string().transform(cleanText).pipe(z.string().min(min, `Must be at least ${min} characters`).max(max, `Must be at most ${max} characters`));

export const vehicleSlugField = z
  .string()
  .transform(cleanLine)
  .refine(isValidVehicleSlug, { message: "Unknown vehicle" });

/** Honeypot: real users never fill this. */
export const honeypot = z.string().optional();

/** YYYY-MM-DD, real calendar date, today..today+maxDays (UTC). */
export function validateFutureDate(value: string, maxDaysAhead = 180, now = new Date()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value) return false;
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const max = today + maxDaysAhead * 86_400_000;
  return d.getTime() >= today && d.getTime() <= max;
}
