import { z } from "zod";

export const profileSchema = z.object({
  phone: z.string().min(7, "Phone number is too short").optional(),
  location: z.string().min(2).optional(),
  headline: z.string().max(120, "Headline is too long").optional(),
  skills: z.array(z.string().min(1)).optional(),
  education: z
    .array(
      z.object({
        degree: z.string().min(1),
        institute: z.string().min(1),
        year: z.number().int().optional(),
      })
    )
    .optional(),
  experience: z
    .array(
      z.object({
        title: z.string().min(1),
        company: z.string().min(1),
        years: z.number().nonnegative().optional(),
      })
    )
    .optional(),
});