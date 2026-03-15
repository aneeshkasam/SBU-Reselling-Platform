import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { formatListingPrice } from "@/lib/listings";
import { formatMessageTimestamp } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import { auth } from "../../../../auth";
import { MessageForm } from "./message-form";
import { ReportMessageForm } from "./report-message-form";

type MessageThreadPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function MessageThreadPage({
  params,
}: MessageThreadPageProps) {
  const session = await auth();

  if (!session?.user) {
    redirect("/sign-in");
  }

  const { id } = await params;

  const accessCheck = await prisma.conversation.findUnique({
    where: { id },
    select: {
      id: true,
      buyerId: true,
      sellerId: true,
    },
  });

  if (
    !accessCheck ||
    (accessCheck.buyerId !== session.user.id &&
      accessCheck.sellerId !== session.user.id)
  ) {
    notFound();
  }

  await prisma.message.updateMany({
    where: {
      conversationId: id,
      senderId: {
        not: session.user.id,
      },
      readAt: null,
    },
    data: {
      readAt: new Date(),
    },
  });

  const conversation = await prisma.conversation.findUnique({
    where: { id },
    select: {
      id: true,
      buyerId: true,
      sellerId: true,
      listing: {
        select: {
          id: true,
          title: true,
          price: true,
        },
      },
      buyer: {
        select: {
          name: true,
          email: true,
        },
      },
      seller: {
        select: {
          name: true,
          email: true,
        },
      },
      messages: {
        orderBy: {
          createdAt: "asc",
        },
        select: {
          id: true,
          content: true,
          readAt: true,
          createdAt: true,
          senderId: true,
          sender: {
            select: {
              name: true,
            },
          },
        },
      },
    },
  });

  if (
    !conversation ||
    (conversation.buyerId !== session.user.id &&
      conversation.sellerId !== session.user.id)
  ) {
    notFound();
  }

  const isBuyer = conversation.buyerId === session.user.id;
  const counterpart = isBuyer ? conversation.seller : conversation.buyer;

  return (
    <main className="page-shell">
      <div className="page-container grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <section>
          <div className="page-header page-header--split">
            <div>
              <p className="eyebrow">Conversation</p>
              <h1 className="page-title max-w-3xl text-5xl">
                {conversation.listing.title}
              </h1>
              <p className="mt-3 text-sm text-stone-300">
                Talking with {counterpart.name}
              </p>
            </div>
            <Link href="/messages" className="button-secondary">
              Back to inbox
            </Link>
          </div>

          <div className="mt-8 space-y-4">
            {conversation.messages.length === 0 ? (
              <div className="empty-state p-6 text-sm text-stone-400">
                No messages yet. Start the conversation below.
              </div>
            ) : (
              conversation.messages.map((message) => {
                  const isCurrentUser = message.senderId === session.user.id;

                  return (
                    <article
                      key={message.id}
                      className={`rounded-[1.5rem] p-5 ${
                        isCurrentUser
                          ? "ml-auto max-w-[85%] bg-[#d63031] text-white shadow-lg shadow-[#6c1014]/35"
                          : "mr-auto max-w-[85%] border border-white/10 bg-[rgba(16,3,6,0.78)] text-stone-100"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4 text-xs uppercase tracking-[0.15em]">
                        <span className="flex items-center gap-2">
                          {isCurrentUser ? "You" : message.sender.name}
                          {!isCurrentUser && !message.readAt ? (
                            <span className="status-pill px-2 py-1 text-[10px]">
                              New
                            </span>
                          ) : null}
                        </span>
                        <span
                          className={
                            isCurrentUser
                              ? "text-white/75"
                              : "text-stone-500"
                          }
                        >
                          {formatMessageTimestamp(message.createdAt)}
                        </span>
                      </div>
                      <p className="mt-3 whitespace-pre-wrap text-sm leading-7">
                        {message.content}
                      </p>
                    </article>
                  );
              })
            )}
          </div>
        </section>

        <aside className="flex flex-col gap-6">
          <section className="section-panel p-8">
            <p className="eyebrow eyebrow-muted">Thread Details</p>
            <div className="mt-5 space-y-3 text-sm leading-7 text-stone-300">
              <p>Listing: {conversation.listing.title}</p>
              <p>Price: {formatListingPrice(conversation.listing.price)}</p>
              <p>Buyer: {conversation.buyer.name}</p>
              <p>Seller: {conversation.seller.name}</p>
              <p>Contact: {counterpart.email}</p>
            </div>
            <Link
              href={`/listings/${conversation.listing.id}`}
              className="button-secondary mt-6"
            >
              View listing
            </Link>
          </section>

          <section className="section-panel p-8">
            <p className="eyebrow eyebrow-muted">New Message</p>
            <div className="mt-5">
              <MessageForm conversationId={conversation.id} />
            </div>
          </section>

          <section className="section-panel p-8">
            <p className="eyebrow">Report Message</p>
            <p className="mt-4 text-sm leading-7 text-stone-300">
              Use this if a message in the thread is abusive, fraudulent, or
              inappropriate.
            </p>
            {conversation.messages.length > 0 ? (
              <div className="mt-5">
                <ReportMessageForm
                  messageId={
                    conversation.messages[conversation.messages.length - 1].id
                  }
                />
              </div>
            ) : (
              <p className="mt-4 text-sm text-stone-400">
                No messages are available to report yet.
              </p>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}
