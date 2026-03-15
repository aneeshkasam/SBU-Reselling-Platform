import { z } from "zod";

export const reportReasonSchema = z.enum([
  "SPAM",
  "FRAUD",
  "HARASSMENT",
  "PROHIBITED_ITEM",
  "MISLEADING_DESCRIPTION",
  "OTHER",
]);

export const reportStatusSchema = z.enum([
  "OPEN",
  "REVIEWING",
  "RESOLVED",
  "DISMISSED",
]);

export const createReportSchema = z.object({
  reason: reportReasonSchema,
  description: z.string().trim().max(1000).optional().default(""),
});

export const updateReportSchema = z.object({
  status: reportStatusSchema,
});

export type CreateReportInput = z.infer<typeof createReportSchema>;
export type UpdateReportInput = z.infer<typeof updateReportSchema>;
