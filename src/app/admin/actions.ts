"use server";

import { revalidatePath } from "next/cache";

import { ListingStatus, ReportStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import {
  adminListingModerationSchema,
  adminUserRoleSchema,
} from "@/lib/validation/admin";
import { auth } from "../../../auth";

export type AdminActionState = {
  error: string | null;
};

async function requireAdmin() {
  const session = await auth();

  if (!session?.user || session.user.role !== "ADMIN") {
    return null;
  }

  return session.user;
}

export async function moderateListing(
  listingId: string,
  _prevState: AdminActionState,
  formData: FormData,
) {
  const adminUser = await requireAdmin();

  if (!adminUser) {
    return { error: "Only admins can manage listings." };
  }

  const parsed = adminListingModerationSchema.safeParse({
    decision: formData.get("decision"),
  });

  if (!parsed.success) {
    return { error: "Invalid moderation decision." };
  }

  const decision = parsed.data.decision;

  if (decision === "REMOVE_LISTING") {
    await prisma.$transaction([
      prisma.listing.update({
        where: { id: listingId },
        data: { status: ListingStatus.REMOVED },
      }),
      prisma.report.updateMany({
        where: {
          listingId,
          status: {
            in: [ReportStatus.OPEN, ReportStatus.REVIEWING],
          },
        },
        data: { status: ReportStatus.RESOLVED },
      }),
    ]);
  }

  if (decision === "KEEP_ACTIVE") {
    await prisma.$transaction([
      prisma.listing.update({
        where: { id: listingId },
        data: { status: ListingStatus.ACTIVE },
      }),
      prisma.report.updateMany({
        where: {
          listingId,
          status: {
            in: [ReportStatus.OPEN, ReportStatus.REVIEWING],
          },
        },
        data: { status: ReportStatus.DISMISSED },
      }),
    ]);
  }

  if (decision === "RESTORE_LISTING") {
    await prisma.listing.update({
      where: { id: listingId },
      data: { status: ListingStatus.ACTIVE },
    });
  }

  revalidatePath("/admin");
  revalidatePath("/admin/reports");
  revalidatePath(`/listings/${listingId}`);
  revalidatePath("/dashboard");
  revalidatePath("/");
  revalidatePath("/listings");

  return { error: null };
}

export async function updateUserRole(
  userId: string,
  _prevState: AdminActionState,
  formData: FormData,
) {
  const adminUser = await requireAdmin();

  if (!adminUser) {
    return { error: "Only admins can change user roles." };
  }

  const parsed = adminUserRoleSchema.safeParse({
    role: formData.get("role"),
  });

  if (!parsed.success) {
    return { error: "Invalid user role." };
  }

  await prisma.user.update({
    where: { id: userId },
    data: { role: parsed.data.role },
  });

  revalidatePath("/admin");
  revalidatePath("/dashboard");

  return { error: null };
}
