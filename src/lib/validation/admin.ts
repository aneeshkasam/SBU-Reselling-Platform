import { z } from "zod";

export const adminListingModerationSchema = z.object({
  decision: z.enum(["KEEP_ACTIVE", "REMOVE_LISTING", "RESTORE_LISTING"]),
});

export const adminUserRoleSchema = z.object({
  role: z.enum(["BUYER", "SELLER", "ADMIN"]),
});

export type AdminListingModerationInput = z.infer<
  typeof adminListingModerationSchema
>;
export type AdminUserRoleInput = z.infer<typeof adminUserRoleSchema>;
