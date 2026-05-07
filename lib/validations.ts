import { z } from "zod";

export const ingestSalarySchema = z.object({
  company: z.string().min(1),

  role: z.string().min(1),

  level: z.string().optional(), // renamed

  location: z.string().optional(),

  experienceYears: z.coerce.number().nonnegative().optional(),

  baseSalary: z.coerce.number().nonnegative(),

  bonus: z.coerce.number().nonnegative().default(0),

  stock: z.coerce.number().nonnegative().default(0),

  confidenceScore: z.coerce.number().min(0).max(1).optional(),
});

export type IngestSalaryInput = z.infer<typeof ingestSalarySchema>;