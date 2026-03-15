"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { messageSchema } from "@/lib/validation/message";
import { auth } from "../../../../auth";

export type SendMessageState = {
  error: string | null;
};

export async function sendMessage(
  conversationId: string,
  _prevState: SendMessageState,
  formData: FormData,
) {
  const session = await auth();

  if (!session?.user) {
    return { error: "You must be signed in to send a message." };
  }

  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    select: {
      id: true,
      buyerId: true,
      sellerId: true,
    },
  });

  if (
    !conversation ||
    (conversation.buyerId !== session.user.id &&
      conversation.sellerId !== session.user.id)
  ) {
    return { error: "Conversation not found." };
  }

  const parsed = messageSchema.safeParse({
    content: formData.get("content"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid message." };
  }

  await prisma.message.create({
    data: {
      conversationId,
      senderId: session.user.id,
      content: parsed.data.content,
    },
  });

  revalidatePath(`/messages/${conversationId}`);
  revalidatePath("/messages");

  return { error: null };
}
