import { z } from "zod";

// Shared fields, with no defaults, so updates never reset anything
const jobBase = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  skills: z.array(z.string().min(1)),
  location: z.string().min(2, "Location is required"),
  jobType: z.enum(["full-time", "part-time", "internship", "remote"]),
  experienceLevel: z.enum(["fresher", "junior", "mid", "senior"]),
  salaryMin: z.number().nonnegative().optional(),
  salaryMax: z.number().nonnegative().optional(),
  deadline: z.coerce.date().optional(),
  status: z.enum(["open", "closed"]).optional(),
});

const salaryCheck = (d: { salaryMin?: number; salaryMax?: number }) =>
  d.salaryMin === undefined ||
  d.salaryMax === undefined ||
  d.salaryMin <= d.salaryMax;

const salaryMessage = { message: "salaryMin cannot be greater than salaryMax" };

// Creating a job: defaults apply here only
export const jobSchema = jobBase
  .extend({
    skills: z.array(z.string().min(1)).default([]),
    experienceLevel: z
      .enum(["fresher", "junior", "mid", "senior"])
      .default("fresher"),
  })
  .refine(salaryCheck, salaryMessage);

// Updating a job: every field optional, no defaults
export const jobUpdateSchema = jobBase.partial().refine(salaryCheck, salaryMessage);