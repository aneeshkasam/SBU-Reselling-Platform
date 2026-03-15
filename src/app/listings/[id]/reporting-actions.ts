"use server";

import { auth } from "../../../../auth";
import { prisma } from "@/lib/prisma";
import { createReportSchema } from "@/lib/validation/report";

export type ReportListingState = {
  error: string | null;
  success: string | null;
};

export async function reportListing(
  listingId: string,
  _prevState: ReportListingState,
  formData: FormData,
) {
  const session = await auth();

  if (!session?.user) {
    return { error: "You must be signed in to report a listing.", success: null };
  }

  const parsed = createReportSchema.safeParse({
    reason: formData.get("reason"),
    description: formData.get("description"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid report.",
      success: null,
    };
  }

  await prisma.report.create({
    data: {
      reporterId: session.user.id,
      listingId,
      reason: parsed.data.reason,
      description: parsed.data.description || null,
    },
  });

  return {
    error: null,
    success: "Report submitted to the moderation queue.",
  };
}
