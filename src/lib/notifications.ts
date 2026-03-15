import { prisma } from "@/lib/prisma";

export async function getUnreadMessageCount(userId: string) {
  return prisma.message.count({
    where: {
      senderId: {
        not: userId,
      },
      readAt: null,
      conversation: {
        OR: [{ buyerId: userId }, { sellerId: userId }],
      },
    },
  });
}
