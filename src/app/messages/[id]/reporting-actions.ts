"use server";

import { auth } from "../../../../auth";
import { prisma } from "@/lib/prisma";
import { createReportSchema } from "@/lib/validation/report";

export type ReportMessageState = {
  error: string | null;
  success: string | null;
};

export async function reportMessage(
  messageId: string,
  _prevState: ReportMessageState,
  formData: FormData,
) {
  const session = await auth();

  if (!session?.user) {
    return { error: "You must be signed in to report a message.", success: null };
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
      messageId,
      reason: parsed.data.reason,
      description: parsed.data.description || null,
    },
  });

  return {
    error: null,
    success: "Message report submitted to moderation.",
  };
}
