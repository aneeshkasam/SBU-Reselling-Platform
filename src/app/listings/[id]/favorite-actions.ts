"use server";

import { revalidatePath } from "next/cache";

import { auth } from "../../../../auth";
import { prisma } from "@/lib/prisma";

export type FavoriteState = {
  error: string | null;
};

export async function toggleFavorite(
  listingId: string,
  state: FavoriteState,
  payload: FormData,
) {
  void state;
  void payload;

  const session = await auth();

  if (!session?.user) {
    return { error: "You must be signed in to save listings." };
  }

  const listing = await prisma.listing.findUnique({
    where: { id: listingId },
    select: {
      id: true,
      sellerId: true,
    },
  });

  if (!listing) {
    return { error: "Listing not found." };
  }

  if (listing.sellerId === session.user.id) {
    return { error: "You cannot save your own listing." };
  }

  const existingFavorite = await prisma.favorite.findUnique({
    where: {
      userId_listingId: {
        userId: session.user.id,
        listingId,
      },
    },
    select: {
      id: true,
    },
  });

  if (existingFavorite) {
    await prisma.favorite.delete({
      where: {
        userId_listingId: {
          userId: session.user.id,
          listingId,
        },
      },
    });
  } else {
    await prisma.favorite.create({
      data: {
        userId: session.user.id,
        listingId,
      },
    });
  }

  revalidatePath(`/listings/${listingId}`);
  revalidatePath("/saved");
  revalidatePath("/dashboard");

  return { error: null };
}
