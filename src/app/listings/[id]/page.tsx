import Link from "next/link";
import { notFound } from "next/navigation";

import { ListingStatus } from "@/generated/prisma/enums";
import { auth } from "../../../../auth";
import {
  formatListingPrice,
  listingConditionOptions,
  listingStatusLabel,
} from "@/lib/listings";
import { prisma } from "@/lib/prisma";
import { ContactSellerForm } from "./contact-seller-form";
import { FavoriteButton } from "./favorite-button";
import { ListingImageGallery } from "./listing-image-gallery";
import { ReportListingForm } from "./report-listing-form";

type ListingDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ListingDetailPage({
  params,
}: ListingDetailPageProps) {
  const session = await auth();
  const { id } = await params;

  const listing = await prisma.listing.findUnique({
    where: { id },
    select: {
      id: true,
      sellerId: true,
      title: true,
      description: true,
      category: true,
      condition: true,
      status: true,
      price: true,
      createdAt: true,
      publishedAt: true,
      images: {
        orderBy: {
          position: "asc",
        },
        select: {
          id: true,
          url: true,
          altText: true,
        },
      },
      seller: {
        select: {
          name: true,
          email: true,
          verificationStatus: true,
        },
      },
    },
  });

  const canViewListing =
    !!listing &&
    (listing.status === ListingStatus.ACTIVE ||
      session?.user?.id === listing.sellerId ||
      session?.user?.role === "ADMIN");

  if (!canViewListing || !listing) {
    notFound();
  }

  const isFavorited = session?.user
    ? !!(await prisma.favorite.findUnique({
        where: {
          userId_listingId: {
            userId: session.user.id,
            listingId: listing.id,
          },
        },
        select: {
          id: true,
        },
      }))
    : false;

  const conditionLabel =
    listingConditionOptions.find(
      (option) => option.value === listing.condition,
    )?.label ?? listing.condition;

  return (
    <main className="page-shell">
      <div className="page-container grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <section>
          <div className="page-header page-header--split">
            <div>
              <p className="eyebrow">{listing.category}</p>
              <h1 className="page-title max-w-3xl text-5xl md:text-6xl">
                {listing.title}
              </h1>
            </div>
            <span className="status-pill">{listingStatusLabel[listing.status]}</span>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <article className="surface-card p-5">
              <p className="text-sm text-stone-400">Price</p>
              <p className="mt-2 text-3xl font-semibold text-white">
                {formatListingPrice(listing.price)}
              </p>
            </article>
            <article className="surface-card p-5">
              <p className="text-sm text-stone-400">Condition</p>
              <p className="mt-2 text-2xl font-semibold text-white">
                {conditionLabel}
              </p>
            </article>
            <article className="surface-card p-5">
              <p className="text-sm text-stone-400">Published</p>
              <p className="mt-2 text-2xl font-semibold text-white">
                {(listing.publishedAt ?? listing.createdAt).toLocaleDateString()}
              </p>
            </article>
          </div>

          <ListingImageGallery title={listing.title} images={listing.images} />

          <div className="surface-card mt-8 p-6">
            <p className="eyebrow eyebrow-muted">Description</p>
            <p className="mt-4 whitespace-pre-wrap text-base leading-8 text-stone-200">
              {listing.description}
            </p>
          </div>
        </section>

        <aside className="flex flex-col gap-6">
          <section className="section-panel p-8">
            <p className="eyebrow eyebrow-muted">Seller</p>
            <h2 className="mt-4 text-3xl text-white">{listing.seller.name}</h2>
            <p className="mt-3 text-sm leading-7 text-stone-300">
              Email: {listing.seller.email}
            </p>
            <p className="mt-2 text-sm leading-7 text-stone-300">
              Verification: {listing.seller.verificationStatus}
            </p>
            {session?.user && listing.status === ListingStatus.ACTIVE ? (
              <ContactSellerForm
                listingId={listing.id}
                disabled={session.user.id === listing.sellerId}
              />
            ) : session?.user ? (
              <p className="mt-6 text-sm text-stone-400">
                Messaging is only available while the listing is active.
              </p>
            ) : (
              <Link href="/sign-in" className="button-primary mt-6 w-full">
                Sign in to contact seller
              </Link>
            )}
          </section>

          <section className="section-panel p-8">
            <p className="eyebrow eyebrow-muted">Save For Later</p>
            <p className="mt-4 text-sm leading-7 text-stone-300">
              Bookmark this listing if you want to compare it against other
              options before reaching out.
            </p>
            {session?.user && session.user.id !== listing.sellerId ? (
              <div className="mt-5">
                <FavoriteButton
                  listingId={listing.id}
                  isFavorited={isFavorited}
                />
              </div>
            ) : (
              <p className="mt-4 text-sm text-stone-400">
                Only other signed-in users can save this listing.
              </p>
            )}
          </section>

          <section className="section-panel p-8">
            <p className="eyebrow">Moderation</p>
            <p className="mt-4 text-sm leading-7 text-stone-300">
              Something looks wrong with this listing? Send it to the moderation
              queue for review.
            </p>
            {session?.user &&
            session.user.id !== listing.sellerId &&
            listing.status === ListingStatus.ACTIVE ? (
              <ReportListingForm listingId={listing.id} />
            ) : (
              <p className="mt-4 text-sm text-stone-400">
                Only other signed-in users can report active listings.
              </p>
            )}
          </section>

          <section className="section-panel p-8">
            <p className="eyebrow eyebrow-muted">Next Steps</p>
            <ul className="mt-4 space-y-3 text-sm leading-7 text-stone-300">
              <li>Review the item details and price.</li>
              <li>Message the seller directly from this page.</li>
              <li>Confirm pickup details with the seller on campus.</li>
            </ul>
            <Link href="/listings" className="button-secondary mt-6">
              Back to listings
            </Link>
          </section>
        </aside>
      </div>
    </main>
  );
}
