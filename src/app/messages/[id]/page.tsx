import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { formatListingPrice } from "@/lib/listings";
import { formatMessageTimestamp } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import { auth } from "../../../../auth";
import { MessageForm } from "./message-form";
import { ReportMessageForm } from "./report-message-form";

const threadPageLayout = "page-container grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_22rem]";
const threadMainColumn = "flex min-h-[72vh] flex-col";
const threadPanel = "section-panel flex min-h-0 flex-1 flex-col overflow-hidden";
const threadTopBar = "border-b border-white/10 px-6 py-4";
const threadTopBarRow = "flex flex-wrap items-center justify-between gap-3";
const threadMessagesArea = "flex-1 space-y-4 overflow-y-auto px-6 py-6";
const emptyThreadClass = "empty-state p-6 text-sm text-stone-400";
const sentMessageClass =
  "message-bubble sent-bubble ml-auto max-w-[85%] rounded-[1.25rem] bg-[#b91c1c] p-4 shadow-lg shadow-[#6c1014]/20";
const receivedMessageClass =
  "message-bubble received-bubble mr-auto max-w-[85%] rounded-[1.25rem] border border-white/10 bg-[rgba(16,3,6,0.78)] p-4";
const messageMetaRow = "flex items-center justify-between gap-4 text-xs uppercase tracking-[0.15em]";
const messageSenderRow = "flex items-center gap-2";
const messageTextClass = "mt-3 whitespace-pre-wrap text-sm leading-7";
const receivedSenderRow = "flex items-center gap-2 text-[#231819]";
const receivedMessageText = "mt-3 whitespace-pre-wrap text-sm leading-7 text-[#231819]";
const receivedTimeText = "text-[#6e5a5d]";
const composerArea = "border-t border-white/10 bg-[#fffafb] px-6 py-5";
const threadSidebar = "flex flex-col gap-6";
const sidebarCard = "section-panel p-6";
const sidebarTextBlock = "mt-5 space-y-3 text-sm leading-7 text-stone-300";
const receivedTextStyle = { color: "#231819" };
const receivedTimeStyle = { color: "#6e5a5d" };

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
  const latestReportableMessage =
    conversation.messages[conversation.messages.length - 1];

  return (
    <main className="page-shell">
      <div className={threadPageLayout}>
        <section className={threadMainColumn}>
          <div className="page-header split-header">
            <div>
              <p className="eyebrow">Conversation</p>
              <h1 className="page-title max-w-3xl text-5xl">
                {conversation.listing.title}
              </h1>
              <p className="mt-3 text-sm text-stone-300">
                Talking with {counterpart.name}
              </p>
            </div>
            <div className="header-actions">
              <Link href={`/listings/${conversation.listing.id}`} className="button-secondary">
                View listing
              </Link>
              <Link href="/messages" className="button-secondary">
                Back to inbox
              </Link>
            </div>
          </div>

          <div className={threadPanel}>
            <div className={threadTopBar}>
              <div className={threadTopBarRow}>
                <div>
                  <p className="text-sm font-semibold text-white">
                    {counterpart.name}
                  </p>
                  <p className="text-sm text-stone-400">
                    {counterpart.email}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-stone-400">Listing price</p>
                  <p className="text-sm font-semibold text-white">
                    {formatListingPrice(conversation.listing.price)}
                  </p>
                </div>
              </div>
            </div>

            <div className={threadMessagesArea}>
              {conversation.messages.length === 0 ? (
                <div className={emptyThreadClass}>
                  No messages yet. Start the conversation below.
                </div>
              ) : (
                conversation.messages.map((message) => {
                  const isCurrentUser = message.senderId === session.user.id;

                  return (
                    <article
                      key={message.id}
                      className={isCurrentUser ? sentMessageClass : receivedMessageClass}
                    >
                      <div className={messageMetaRow}>
                        <span
                          className={isCurrentUser ? messageSenderRow : receivedSenderRow}
                          style={isCurrentUser ? undefined : receivedTextStyle}
                        >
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
                              ? "sent-time"
                              : receivedTimeText
                          }
                          style={isCurrentUser ? undefined : receivedTimeStyle}
                        >
                          {formatMessageTimestamp(message.createdAt)}
                        </span>
                      </div>
                      <p
                        className={isCurrentUser ? messageTextClass : receivedMessageText}
                        style={isCurrentUser ? undefined : receivedTextStyle}
                      >
                        {message.content}
                      </p>
                    </article>
                  );
                })
              )}
            </div>

            <div className={composerArea}>
              <MessageForm conversationId={conversation.id} />
            </div>
          </div>
        </section>

        <aside className={threadSidebar}>
          <section className={sidebarCard}>
            <p className="eyebrow eyebrow-muted">Thread Details</p>
            <div className={sidebarTextBlock}>
              <p>Listing: {conversation.listing.title}</p>
              <p>Price: {formatListingPrice(conversation.listing.price)}</p>
              <p>Buyer: {conversation.buyer.name}</p>
              <p>Seller: {conversation.seller.name}</p>
              <p>Contact: {counterpart.email}</p>
            </div>
          </section>

          <section className={sidebarCard}>
            <p className="eyebrow">Report Message</p>
            <p className="mt-4 text-sm leading-7 text-stone-300">
              Use this if a message in the thread is abusive, fraudulent, or
              inappropriate.
            </p>
            {latestReportableMessage ? (
              <div className="mt-5">
                <ReportMessageForm messageId={latestReportableMessage.id} />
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
