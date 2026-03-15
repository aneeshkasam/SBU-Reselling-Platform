import { z } from "zod";

export const listingConditionSchema = z.enum([
  "NEW",
  "LIKE_NEW",
  "GOOD",
  "FAIR",
  "POOR",
]);

export const listingSchema = z.object({
  title: z.string().trim().min(5).max(100),
  description: z.string().trim().min(20).max(2000),
  price: z.coerce.number().nonnegative().max(10000),
  category: z.string().trim().min(2).max(50),
  condition: listingConditionSchema,
});

export type ListingInput = z.infer<typeof listingSchema>;

export const listingStatusSchema = z.enum([
  "DRAFT",
  "ACTIVE",
  "RESERVED",
  "SOLD",
  "REMOVED",
]);

export const listingUpdateSchema = listingSchema.extend({
  status: listingStatusSchema,
});

export type ListingUpdateInput = z.infer<typeof listingUpdateSchema>;
