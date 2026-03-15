"use server";

import { redirect } from "next/navigation";

import { ListingStatus } from "@/generated/prisma/enums";
import { auth } from "../../../../auth";
import { prisma } from "@/lib/prisma";
import { storeListingImages } from "@/lib/uploads";
import { listingSchema } from "@/lib/validation/listing";

export type CreateListingState = {
  error: string | null;
};

export async function createListing(
  _prevState: CreateListingState,
  formData: FormData,
) {
  const session = await auth();

  if (!session?.user) {
    return { error: "You must be signed in to create a listing." };
  }

  const parsed = listingSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    price: formData.get("price"),
    category: formData.get("category"),
    condition: formData.get("condition"),
  });

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return { error: firstIssue?.message ?? "Invalid listing data." };
  }

  const images = await storeListingImages(
    formData
      .getAll("images")
      .filter((value): value is File => value instanceof File),
  );

  await prisma.listing.create({
    data: {
      sellerId: session.user.id,
      title: parsed.data.title,
      description: parsed.data.description,
      price: parsed.data.price,
      category: parsed.data.category,
      condition: parsed.data.condition,
      status: ListingStatus.ACTIVE,
      publishedAt: new Date(),
      images: images.length
        ? {
            create: images,
          }
        : undefined,
    },
  });

  redirect("/dashboard");
}
