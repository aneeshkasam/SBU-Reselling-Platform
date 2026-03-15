import { z } from "zod";

export const listingAssistRequestSchema = z.object({
  title: z.string().trim().min(3).max(100),
  category: z.string().trim().max(50).optional().default(""),
  condition: z.enum(["NEW", "LIKE_NEW", "GOOD", "FAIR", "POOR"]),
  description: z.string().trim().max(2000).optional().default(""),
});

export const listingAssistResponseSchema = z.object({
  suggestedCategory: z.string().trim().min(2).max(50),
  suggestedDescription: z.string().trim().min(20).max(2000),
  sellingTips: z.array(z.string().trim().min(3).max(160)).max(3),
});

export type ListingAssistRequest = z.infer<typeof listingAssistRequestSchema>;
export type ListingAssistResponse = z.infer<typeof listingAssistResponseSchema>;
