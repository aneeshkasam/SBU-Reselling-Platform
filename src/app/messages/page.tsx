import Link from "next/link";
import { redirect } from "next/navigation";

import { formatMessageTimestamp } from "@/lib/messages";
import { getUnreadMessageCount } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";
import { auth } from "../../../auth";

const unreadPillClass =
  "mt-2 inline-flex rounded-full border border-[#e7c3c7] bg-[#fff3f4] px-4 py-2 text-sm font-semibold text-[#990f1c]";
const emptyInboxText =
  "mt-3 max-w-xl text-sm leading-7 text-stone-400";
const inboxGrid = "grid gap-4";
const inboxCard =
  "section-panel p-6 transition hover:-translate-y-1 hover:border-[#f0b4ad]/30";
const inboxCardTop = "flex flex-wrap items-start justify-between gap-4";
const inboxLabel = "text-xs uppercase tracking-[0.2em] text-stone-500";
const inboxFooter =
  "mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-4";

export default async function MessagesPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/sign-in");
  }

  const totalUnreadCount = await getUnreadMessageCount(session.user.id);

  const conversations = await prisma.conversation.findMany({
    where: {
      OR: [{ buyerId: session.user.id }, { sellerId: session.user.id }],
    },
    orderBy: {
      updatedAt: "desc",
    },
    select: {
      id: true,
      updatedAt: true,
      listing: {
        select: {
          id: true,
          title: true,
          price: true,
        },
      },
      buyerId: true,
      buyer: {
        select: {
          name: true,
        },
      },
      seller: {
        select: {
          name: true,
        },
      },
      messages: {
        orderBy: {
          createdAt: "desc",
        },
        take: 10,
        select: {
          id: true,
          content: true,
          readAt: true,
          createdAt: true,
          senderId: true,
        },
      },
    },
  });

  return (
    <main className="page-shell">
      <div className="page-container flex flex-col gap-8">
        <section className="page-header">
          <p className="eyebrow">Inbox</p>
          <h1 className="page-title max-w-4xl text-5xl">
            Conversations tied to real campus listings.
          </h1>
          <p className="page-copy mt-4 max-w-2xl">
            Buyers and sellers meet here. Each thread stays anchored to a
            listing so pickup plans and item details stay in context.
          </p>
          <div className={unreadPillClass}>
            {totalUnreadCount} unread{" "}
            {totalUnreadCount === 1 ? "message" : "messages"}
          </div>
        </section>

        {conversations.length === 0 ? (
          <section className="empty-state p-8">
            <h2 className="text-2xl font-semibold text-white">
              No conversations yet.
            </h2>
            <p className={emptyInboxText}>
              Browse the marketplace and message a seller to start your first
              thread.
            </p>
            <Link href="/listings" className="button-primary mt-6">
              Browse listings
            </Link>
          </section>
        ) : (
          <section className={inboxGrid}>
            {conversations.map((conversation) => {
              const latestMessage = conversation.messages[0];
              const unreadCount = conversation.messages.filter(
                (message) =>
                  message.senderId !== session.user.id &&
                  message.readAt === null,
              ).length;
              const counterpartName =
                conversation.buyerId === session.user.id
                  ? conversation.seller.name
                  : conversation.buyer.name;

              return (
                <Link
                  key={conversation.id}
                  href={`/messages/${conversation.id}`}
                  className={inboxCard}
                >
                  <div className={inboxCardTop}>
                    <div>
                      <p className={inboxLabel}>
                        Listing
                      </p>
                      <h2 className="mt-2 text-3xl text-white">
                        {conversation.listing.title}
                      </h2>
                      <p className="mt-2 text-sm text-stone-400">
                        With {counterpartName}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      {unreadCount > 0 ? (
                        <span className="status-pill">{unreadCount} new</span>
                      ) : null}
                      <p className="text-sm text-stone-400">
                        {formatMessageTimestamp(
                          latestMessage?.createdAt ?? conversation.updatedAt,
                        )}
                      </p>
                    </div>
                  </div>

                  <div className={inboxFooter}>
                    <p
                      className={`max-w-3xl text-sm leading-7 ${
                        unreadCount > 0
                          ? "font-medium text-white"
                          : "text-stone-300"
                      }`}
                    >
                      {latestMessage?.content ?? "Conversation created"}
                    </p>
                    <p
                      className={`text-sm font-medium ${
                        unreadCount > 0 ? "text-amber-100" : "text-stone-300"
                      }`}
                    >
                      Open thread
                    </p>
                  </div>
                </Link>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}
