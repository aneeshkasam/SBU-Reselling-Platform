"use server";

import { redirect } from "next/navigation";

import { auth } from "../../../../../auth";
import { prisma } from "@/lib/prisma";
import { deleteListingImages, storeListingImages } from "@/lib/uploads";
import { listingUpdateSchema } from "@/lib/validation/listing";

export type UpdateListingState = {
  error: string | null;
};

export async function updateListing(
  listingId: string,
  _prevState: UpdateListingState,
  formData: FormData,
) {
  const session = await auth();

  if (!session?.user) {
    return { error: "You must be signed in to update a listing." };
  }

  const existingListing = await prisma.listing.findUnique({
    where: { id: listingId },
    select: {
      sellerId: true,
      images: {
        select: {
          url: true,
        },
      },
    },
  });

  if (!existingListing || existingListing.sellerId !== session.user.id) {
    return { error: "You do not have permission to edit this listing." };
  }

  const parsed = listingUpdateSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    price: formData.get("price"),
    category: formData.get("category"),
    condition: formData.get("condition"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid listing update.",
    };
  }

  const uploadedImages = formData
    .getAll("images")
    .filter((value): value is File => value instanceof File && value.size > 0);
  const newImages = uploadedImages.length
    ? await storeListingImages(uploadedImages)
    : [];

  if (newImages.length) {
    await deleteListingImages(existingListing.images.map((image) => image.url));
  }

  await prisma.listing.update({
    where: {
      id: listingId,
    },
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      price: parsed.data.price,
      category: parsed.data.category,
      condition: parsed.data.condition,
      status: parsed.data.status,
      publishedAt:
        parsed.data.status === "ACTIVE" ? new Date() : undefined,
      images: newImages.length
        ? {
            deleteMany: {},
            create: newImages,
          }
        : undefined,
    },
  });

  redirect("/dashboard");
}

export async function deleteListing(listingId: string) {
  const session = await auth();

  if (!session?.user) {
    return;
  }

  const listing = await prisma.listing.findUnique({
    where: { id: listingId },
    select: {
      sellerId: true,
    },
  });

  if (!listing || listing.sellerId !== session.user.id) {
    return;
  }

  await prisma.listing.delete({
    where: {
      id: listingId,
    },
  });

  redirect("/dashboard");
}
