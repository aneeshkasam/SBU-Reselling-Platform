"use server";

import { redirect } from "next/navigation";

import { ListingStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { messageSchema } from "@/lib/validation/message";
import { auth } from "../../../../auth";

export type ContactSellerState = {
  error: string | null;
};

export async function contactSeller(
  listingId: string,
  _prevState: ContactSellerState,
  formData: FormData,
) {
  const session = await auth();

  if (!session?.user) {
    return { error: "You must be signed in to contact the seller." };
  }

  const parsedMessage = messageSchema.safeParse({
    content: formData.get("content"),
  });

  if (!parsedMessage.success) {
    return {
      error: parsedMessage.error.issues[0]?.message ?? "Invalid message.",
    };
  }

  const listing = await prisma.listing.findUnique({
    where: { id: listingId },
    select: {
      id: true,
      sellerId: true,
      status: true,
    },
  });

  if (!listing || listing.status !== ListingStatus.ACTIVE) {
    return { error: "This listing is no longer available." };
  }

  if (listing.sellerId === session.user.id) {
    return { error: "You cannot message yourself about your own listing." };
  }

  const conversation = await prisma.conversation.upsert({
    where: {
      listingId_buyerId_sellerId: {
        listingId: listing.id,
        buyerId: session.user.id,
        sellerId: listing.sellerId,
      },
    },
    update: {},
    create: {
      listingId: listing.id,
      buyerId: session.user.id,
      sellerId: listing.sellerId,
    },
    select: {
      id: true,
    },
  });

  await prisma.message.create({
    data: {
      conversationId: conversation.id,
      senderId: session.user.id,
      content: parsedMessage.data.content,
    },
  });

  redirect(`/messages/${conversation.id}`);
}
