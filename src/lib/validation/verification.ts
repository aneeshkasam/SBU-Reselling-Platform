import { z } from "zod";

export const verificationDecisionSchema = z.object({
  status: z.enum(["VERIFIED", "REJECTED"]),
  reviewerNote: z.string().trim().max(500).optional().default(""),
});

export type VerificationDecisionInput = z.infer<
  typeof verificationDecisionSchema
>;
