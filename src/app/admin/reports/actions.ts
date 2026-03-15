"use server";

import { revalidatePath } from "next/cache";

import { auth } from "../../../../auth";
import { prisma } from "@/lib/prisma";
import { updateReportSchema } from "@/lib/validation/report";

export type ReviewReportState = {
  error: string | null;
};

export async function updateReportStatus(
  reportId: string,
  _prevState: ReviewReportState,
  formData: FormData,
) {
  const session = await auth();

  if (!session?.user || session.user.role !== "ADMIN") {
    return { error: "Only admins can review reports." };
  }

  const parsed = updateReportSchema.safeParse({
    status: formData.get("status"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid report status." };
  }

  await prisma.report.update({
    where: { id: reportId },
    data: {
      status: parsed.data.status,
    },
  });

  revalidatePath("/admin/reports");

  return { error: null };
}
