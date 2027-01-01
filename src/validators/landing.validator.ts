import { z } from "zod";

export const createDemoRequestSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(120, "Name must be 120 characters or fewer."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid work email address.")
    .max(160, "Email address is too long."),
  phone: z
    .string()
    .trim()
    .min(6, "Please provide a valid phone or WhatsApp number.")
    .max(32, "Phone number is too long.")
    .regex(/^[+\d\s\-()]+$/, "Phone number contains invalid characters."),
  companyName: z
    .string()
    .trim()
    .min(2, "Please enter your agency or company name.")
    .max(140, "Company name must be 140 characters or fewer."),
  companyType: z.enum([
    "real_estate_agency",
    "property_developer",
    "brokerage_group",
    "other",
  ]),
  market: z.enum(["dubai_uae", "united_kingdom", "pakistan", "other"]),
  planInterest: z
    .enum(["starter", "growth", "professional", "enterprise", "undecided"])
    .default("undecided"),
  databaseSize: z.string().trim().max(60).optional(),
  preferredDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Preferred date must be in YYYY-MM-DD format.")
    .optional()
    .or(z.literal("")),
  preferredTimeSlot: z.string().trim().max(40).optional(),
  timezone: z.string().trim().min(2).max(80).default("Asia/Dubai"),
  notes: z.string().trim().max(1000, "Notes must be 1,000 characters or fewer.").optional(),
  consentAccepted: z.literal(true, {
    errorMap: () => ({
      message: "Please confirm consent so our team can contact you about your demo.",
    }),
  }),
  sourcePage: z.string().trim().max(120).optional().default("landing_page"),
  // Anti-spam honeypot field — must stay empty
  website: z.string().max(0).optional(),
});

export const updateDemoStatusSchema = z.object({
  status: z.enum(["new", "contacted", "scheduled", "completed", "archived"]),
});

export const pilotUpdateSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address.")
    .max(160),
  market: z.enum(["dubai_uae", "united_kingdom", "pakistan", "other"]).default("dubai_uae"),
  consentAccepted: z.literal(true, {
    errorMap: () => ({
      message: "Consent is required to receive pilot updates.",
    }),
  }),
  website: z.string().max(0).optional(),
});

export type CreateDemoRequestInput = z.infer<typeof createDemoRequestSchema>;
export type UpdateDemoStatusInput = z.infer<typeof updateDemoStatusSchema>;
export type PilotUpdateInput = z.infer<typeof pilotUpdateSchema>;
