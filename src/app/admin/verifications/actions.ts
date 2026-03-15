"use server";

import { revalidatePath } from "next/cache";

import { auth } from "../../../../auth";
import { prisma } from "@/lib/prisma";
import { verificationDecisionSchema } from "@/lib/validation/verification";

export type VerificationReviewState = {
  error: string | null;
};

export async function reviewVerification(
  verificationId: string,
  _prevState: VerificationReviewState,
  formData: FormData,
) {
  const session = await auth();

  if (!session?.user || session.user.role !== "ADMIN") {
    return { error: "Only admins can review verifications." };
  }

  const parsed = verificationDecisionSchema.safeParse({
    status: formData.get("status"),
    reviewerNote: formData.get("reviewerNote"),
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? "Invalid verification decision.",
    };
  }

  const verification = await prisma.studentVerification.findUnique({
    where: { id: verificationId },
    select: {
      id: true,
      userId: true,
    },
  });

  if (!verification) {
    return { error: "Verification request not found." };
  }

  await prisma.studentVerification.update({
    where: { id: verificationId },
    data: {
      status: parsed.data.status,
      reviewerNote: parsed.data.reviewerNote || null,
      reviewedAt: new Date(),
      user: {
        update: {
          verificationStatus: parsed.data.status,
        },
      },
    },
  });

  revalidatePath("/admin/verifications");
  revalidatePath("/dashboard");

  return { error: null };
}
