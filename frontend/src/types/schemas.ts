import { z } from "zod";

// Zod schema for creating/updating a person
export const personSchema = z.object({
  firstName: z.string().min(1, "First Name is required"),
  lastName: z.string().min(1, "Last Name is required"),
  email: z.string().min(1, "Email is required").email("Email format is invalid"),
  status: z.enum(["lead", "active", "churned"]),
  phone: z.string().optional(),
  company: z.string().optional(),
  roleTitle: z.string().optional(),
  tags: z.string().optional(),
  notes: z.string().optional(),
  source: z.string().optional(),
  lastContactedAt: z.string().optional(),
});

export type PersonSchema = z.infer<typeof personSchema>;
