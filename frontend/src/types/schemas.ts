import { z } from "zod";

// Zod schema for form validation (frontend)
// Optional fields accept empty strings and transform them to undefined
export const personSchema = z.object({
  firstName: z.string().min(1, "First Name is required"),
  lastName: z.string().min(1, "Last Name is required"),
  email: z.string().min(1, "Email is required").email("Email format is invalid"),
  status: z.enum(["lead", "active", "churned"], { message: "Status must be lead, active, or churned" }),
  phone: z.string().transform(val => val === "" ? undefined : val).optional().nullable(),
  company: z.string().transform(val => val === "" ? undefined : val).optional().nullable(),
  roleTitle: z.string().transform(val => val === "" ? undefined : val).optional().nullable(),
  tags: z.string().transform(val => val === "" ? undefined : val).optional().nullable(),
  notes: z.string().transform(val => val === "" ? undefined : val).optional().nullable(),
  // Source can be empty string (will be transformed to undefined) or a valid enum value
  source: z.string().refine(
    val => val === "" || ["referral", "inbound", "event", "outbound", "other"].includes(val),
    { message: "Invalid source" }
  ).transform(val => val === "" ? undefined : val).optional().nullable(),
  lastContactedAt: z.string().transform(val => val === "" ? undefined : val).optional().nullable(),
});

export type PersonSchema = z.infer<typeof personSchema>;
