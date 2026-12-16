import { z } from "zod";

export const applySchema = z.object({
  coverLetter: z.string().max(2000, "Cover letter is too long").optional(),
  resumeUrl: z.string().url("Invalid resume URL").optional(),
});

export const statusSchema = z.object({
  status: z.enum(["applied", "shortlisted", "rejected", "hired"]),
});