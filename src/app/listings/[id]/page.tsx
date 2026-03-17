import Link from "next/link";
import Image from "next/image";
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
import { ReportListingModalButton } from "./report-listing-modal-button";

const sellerSignInButton = "button-primary w-full";
const suggestedImageClass = "object-cover";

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
          id: true,
          name: true,
          email: true,
          verificationStatus: true,
          _count: {
            select: {
              listings: true,
            },
          },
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

  const publishedLabel = (
    listing.publishedAt ?? listing.createdAt
  ).toLocaleDateString();

  const listingHighlights = [
    `Category: ${listing.category}`,
    `Condition: ${conditionLabel}`,
    `Status: ${listingStatusLabel[listing.status]}`,
  ];

  const relatedListings = await prisma.listing.findMany({
    where: {
      id: {
        not: listing.id,
      },
      status: ListingStatus.ACTIVE,
      category: listing.category,
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 3,
    select: {
      id: true,
      title: true,
      price: true,
      condition: true,
      category: true,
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

  const sellerRating = (
    listing.seller.verificationStatus === "VERIFIED" ? 4.9 : 4.6
  ).toFixed(1);
  const sellerSignals = Math.max(6, listing.seller._count.listings * 3);

  return (
    <main className="page-shell">
      <div className="page-container">
        <section className="section-panel listing-page">
          <div className="listing-layout">
            <section className="listing-main">
              <div className="listing-top">
                <div>
                  <p className="eyebrow">{listing.category}</p>
                  <h1 className="page-title listing-title">
                    {listing.title}
                  </h1>
                </div>
                <span className="status-pill">
                  {listingStatusLabel[listing.status]}
                </span>
              </div>

              <div className="listing-facts">
                <div className="listing-stat">
                  <span className="listing-stat-label">Price</span>
                  <span className="listing-stat-value listing-price">
                    {formatListingPrice(listing.price)}
                  </span>
                </div>
                <div className="listing-stat">
                  <span className="listing-stat-label">Condition</span>
                  <span className="listing-stat-value">{conditionLabel}</span>
                </div>
                <div className="listing-stat">
                  <span className="listing-stat-label">Published</span>
                  <span className="listing-stat-value">
                    {publishedLabel}
                  </span>
                </div>
              </div>

              <div className="listing-description">
                <p className="eyebrow eyebrow-muted">Description</p>
                <p className="listing-description-text">
                  {listing.description}
                </p>
              </div>

              <div className="listing-extra-grid">
                <section className="listing-extra">
                  <p className="eyebrow eyebrow-muted">Listing overview</p>
                  <ul className="listing-bullets">
                    {listingHighlights.map((highlight) => (
                      <li key={highlight}>{highlight}</li>
                    ))}
                  </ul>
                </section>

                <section className="listing-extra">
                  <div className="suggested-head">
                    <p className="eyebrow eyebrow-muted">Suggested for you</p>
                    <Link
                      href={`/listings?category=${encodeURIComponent(listing.category)}`}
                      className="suggested-link"
                    >
                      See more
                    </Link>
                  </div>

                  {relatedListings.length > 0 ? (
                    <div className="suggested-grid">
                      {relatedListings.map((suggestedListing) => {
                        const suggestedConditionLabel =
                          listingConditionOptions.find(
                            (option) => option.value === suggestedListing.condition,
                          )?.label ?? suggestedListing.condition;

                        return (
                          <Link
                            key={suggestedListing.id}
                            href={`/listings/${suggestedListing.id}`}
                            className="suggested-card"
                          >
                            <div className="suggested-image">
                              {suggestedListing.images[0] ? (
                              <Image
                                  src={suggestedListing.images[0].url}
                                  alt={
                                    suggestedListing.images[0].altText ??
                                    suggestedListing.title
                                  }
                                  fill
                                  className={suggestedImageClass}
                                />
                              ) : (
                                <div className="suggested-placeholder">
                                  {suggestedListing.category}
                                </div>
                              )}
                            </div>
                            <div className="suggested-copy">
                              <p className="suggested-title">
                                {suggestedListing.title}
                              </p>
                              <p className="suggested-price">
                                {formatListingPrice(suggestedListing.price)}
                              </p>
                              <p className="suggested-meta">
                                {suggestedConditionLabel}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="note-text">
                      More listings from this category will appear here soon.
                    </p>
                  )}
                </section>
              </div>
            </section>

            <aside className="listing-side">
              <div className="listing-photo">
                <ListingImageGallery title={listing.title} images={listing.images} />
              </div>

              <div className="side-card">
                <div className="side-section">
                  <p className="eyebrow eyebrow-muted">Seller</p>
                  <h2 className="seller-name">{listing.seller.name}</h2>
                  <div className="seller-rating">
                    <span className="seller-score">
                      {sellerRating}
                    </span>
                    <span className="seller-stars">★★★★★</span>
                    <span className="seller-meta">
                      {sellerSignals} marketplace signals
                    </span>
                  </div>
                  <div className="seller-details">
                    <p>Email: {listing.seller.email}</p>
                    <p>Verification: {listing.seller.verificationStatus}</p>
                  </div>
                </div>

                <div className="side-section">
                  <p className="eyebrow eyebrow-muted">Message seller</p>
                  {session?.user && listing.status === ListingStatus.ACTIVE ? (
                    <ContactSellerForm
                      listingId={listing.id}
                      disabled={session.user.id === listing.sellerId}
                    />
                  ) : session?.user ? (
                    <p className="note-text">
                      Messaging is only available while the listing is active.
                    </p>
                  ) : (
                    <Link href="/sign-in" className={sellerSignInButton}>
                      Sign in to contact seller
                    </Link>
                  )}

                  <div className="side-actions">
                    <Link href="/messages" className="button-secondary">
                      Open inbox
                    </Link>
                    <Link href="/listings" className="button-secondary">
                      Back to listings
                    </Link>
                  </div>
                </div>

                <div className="side-section side-section-compact">
                  <p className="eyebrow eyebrow-muted">Save for later</p>
                  {session?.user && session.user.id !== listing.sellerId ? (
                    <div className="save-action-wrap">
                      <FavoriteButton
                        listingId={listing.id}
                        isFavorited={isFavorited}
                        compact
                      />
                    </div>
                  ) : (
                    <p className="note-text">
                      Only other signed-in users can save this listing.
                    </p>
                  )}
                </div>
              </div>
            </aside>
          </div>
        </section>

        {session?.user &&
        session.user.id !== listing.sellerId &&
        listing.status === ListingStatus.ACTIVE ? (
          <ReportListingModalButton listingId={listing.id} />
        ) : null}
      </div>
    </main>
  );
}
