import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import { formatListingPrice, listingStatusLabel } from "@/lib/listings";
import { getUnreadMessageCount } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";
import { auth, signOut } from "../../../auth";

const dashboardLayout = "page-container flex max-w-5xl flex-col gap-8";
const statsGrid = "grid gap-4 md:grid-cols-2 xl:grid-cols-5";
const sectionTopRow = "flex flex-wrap items-center justify-between gap-4";
const emptyListingText = "mt-2 max-w-xl text-sm leading-7 text-stone-400";
const listingGrid = "mt-6 grid gap-4 md:grid-cols-2";
const noImageClass = "flex h-full items-center justify-center text-sm text-stone-500";
const listingCardTop = "flex items-start justify-between gap-4";
const listingCategoryText = "text-xs uppercase tracking-[0.2em] text-stone-500";
const listingTitleText = "mt-2 text-xl font-semibold text-white";
const listingBottomRow = "mt-6 flex items-end justify-between gap-4";
const priceLabelText = "text-sm text-stone-400";
const priceValueText = "mt-1 text-2xl font-semibold text-white";
const listingDateText = "text-sm text-stone-500";
const footerLinks = "flex flex-wrap gap-4";

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/sign-in");
  }

  const listings = await prisma.listing.findMany({
    where: {
      sellerId: session.user.id,
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 6,
    select: {
      id: true,
      title: true,
      category: true,
      status: true,
      price: true,
      createdAt: true,
      images: {
        orderBy: {
          position: "asc",
        },
        take: 1,
        select: {
          url: true,
          altText: true,
        },
      },
    },
  });

  const verification = await prisma.studentVerification.findUnique({
    where: {
      userId: session.user.id,
    },
    select: {
      schoolEmail: true,
      status: true,
      submittedAt: true,
      reviewedAt: true,
      reviewerNote: true,
    },
  });

  const savedCount = await prisma.favorite.count({
    where: {
      userId: session.user.id,
    },
  });

  const unreadMessageCount = await getUnreadMessageCount(session.user.id);

  return (
    <main className="page-shell">
      <div className={dashboardLayout}>
        <section className="page-header split-header">
          <div>
            <p className="eyebrow">Dashboard</p>
            <h1 className="page-title text-5xl md:text-6xl">
              Welcome, {session.user.name}
            </h1>
            <p className="page-copy mt-5 max-w-2xl text-base">
              Your Seawolf Market workspace tracks your listings, saved items,
              verification status, and conversations in one place.
            </p>
          </div>
          <div className="header-actions">
            <Link href="/listings/new" className="button-primary">
              Create listing
            </Link>
            <Link href="/messages" className="button-secondary">
              Open inbox{unreadMessageCount > 0 ? ` (${unreadMessageCount})` : ""}
            </Link>
          </div>
        </section>

        <section className={statsGrid}>
          <article className="stat-card p-6">
            <p className="text-sm text-stone-400">Email</p>
            <p className="mt-2 text-lg text-white">{session.user.email}</p>
          </article>
          <article className="stat-card p-6">
            <p className="text-sm text-stone-400">Role</p>
            <p className="mt-2 text-lg text-white">{session.user.role}</p>
          </article>
          <article className="stat-card p-6">
            <p className="text-sm text-stone-400">Verification</p>
            <p className="mt-2 text-lg text-white">
              {session.user.verificationStatus}
            </p>
          </article>
          <article className="stat-card p-6">
            <p className="text-sm text-stone-400">Saved listings</p>
            <p className="mt-2 text-lg text-white">{savedCount}</p>
          </article>
          <article className="stat-card p-6">
            <p className="text-sm text-stone-400">Unread messages</p>
            <p className="mt-2 text-lg text-white">{unreadMessageCount}</p>
          </article>
        </section>

        <section className="section-panel p-8">
          <div className={sectionTopRow}>
            <div>
              <p className="eyebrow eyebrow-muted">Student Verification</p>
              <h2 className="mt-3 text-3xl text-white">
                Campus account status
              </h2>
            </div>
            {session.user.role === "ADMIN" ? (
              <Link href="/admin/verifications" className="button-secondary">
                Review verifications
              </Link>
            ) : null}
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <article className="surface-card p-6">
              <p className="text-sm text-stone-400">School email</p>
              <p className="mt-2 text-lg text-white">
                {verification?.schoolEmail ?? session.user.email}
              </p>
              <p className="mt-4 text-sm text-stone-400">Status</p>
              <p className="mt-2 text-2xl font-semibold text-white">
                {verification?.status ?? session.user.verificationStatus}
              </p>
            </article>

            <article className="surface-card p-6">
              <p className="text-sm text-stone-400">Timeline</p>
              <p className="mt-2 text-sm leading-7 text-stone-300">
                Submitted:{" "}
                {verification?.submittedAt?.toLocaleString() ?? "Not submitted"}
              </p>
              <p className="mt-2 text-sm leading-7 text-stone-300">
                Reviewed:{" "}
                {verification?.reviewedAt?.toLocaleString() ?? "Awaiting review"}
              </p>
              {verification?.reviewerNote ? (
                <p className="mt-4 text-sm leading-7 text-stone-300">
                  Reviewer note: {verification.reviewerNote}
                </p>
              ) : (
                <p className="mt-4 text-sm leading-7 text-stone-400">
                  No reviewer note yet.
                </p>
              )}
            </article>
          </div>
        </section>

        <section className="section-panel p-8">
          <div className={sectionTopRow}>
            <div>
              <p className="eyebrow eyebrow-muted">Your Listings</p>
              <h2 className="mt-3 text-3xl text-white">Seller workspace</h2>
            </div>
            <Link href="/listings/new" className="button-primary">
              Create listing
            </Link>
          </div>

          {listings.length === 0 ? (
            <div className="empty-state mt-6 p-6">
              <p className="text-lg text-white">No listings yet.</p>
              <p className={emptyListingText}>
                Create your first listing to start turning this dashboard into a
                working seller portal.
              </p>
            </div>
          ) : (
            <div className={listingGrid}>
              {listings.map((listing) => (
                <article key={listing.id} className="surface-card p-6">
                  <div className="image-frame mb-5 h-40">
                    {listing.images[0] ? (
                      <Image
                        src={listing.images[0].url}
                        alt={listing.images[0].altText ?? listing.title}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className={noImageClass}>
                        No image uploaded
                      </div>
                    )}
                  </div>

                  <div className={listingCardTop}>
                    <div>
                      <p className={listingCategoryText}>
                        {listing.category}
                      </p>
                      <h3 className={listingTitleText}>
                        {listing.title}
                      </h3>
                    </div>
                    <span className="status-pill">
                      {listingStatusLabel[listing.status]}
                    </span>
                  </div>

                  <div className={listingBottomRow}>
                    <div>
                      <p className={priceLabelText}>Price</p>
                      <p className={priceValueText}>
                        {formatListingPrice(listing.price)}
                      </p>
                    </div>
                    <p className={listingDateText}>
                      {listing.createdAt.toLocaleDateString()}
                    </p>
                  </div>

                  <div className="listing-card-actions">
                    <Link
                      href={`/listings/${listing.id}`}
                      className="button-primary listing-card-button"
                    >
                      Open listing
                    </Link>
                    <Link
                      href={`/listings/${listing.id}/edit`}
                      className="button-primary listing-card-button"
                    >
                      Edit listing
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className={footerLinks}>
          <Link href="/dashboard" className="button-secondary">
            Overview
          </Link>
          <Link href="/saved" className="button-secondary">
            Saved listings
          </Link>
          {session.user.role === "ADMIN" ? (
            <Link href="/admin" className="button-secondary">
              Admin controls
            </Link>
          ) : null}
          {session.user.role === "ADMIN" ? (
            <Link href="/admin/reports" className="button-secondary">
              Review reports
            </Link>
          ) : null}
          <Link href="/listings" className="button-secondary">
            Browse marketplace
          </Link>
          <Link href="/" className="button-secondary">
            Home
          </Link>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/sign-in" });
            }}
          >
            <button type="submit" className="button-primary">
              Sign out
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
