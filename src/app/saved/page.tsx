import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import { ListingStatus } from "@/generated/prisma/enums";
import {
  formatListingPrice,
  listingConditionOptions,
  listingStatusLabel,
} from "@/lib/listings";
import { prisma } from "@/lib/prisma";
import { auth } from "../../../auth";

export default async function SavedListingsPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/sign-in");
  }

  const favorites = await prisma.favorite.findMany({
    where: {
      userId: session.user.id,
      listing: {
        status: ListingStatus.ACTIVE,
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      createdAt: true,
      listing: {
        select: {
          id: true,
          title: true,
          category: true,
          condition: true,
          price: true,
          status: true,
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
          seller: {
            select: {
              name: true,
            },
          },
        },
      },
    },
  });

  return (
    <main className="page-shell">
      <div className="page-container flex flex-col gap-8">
        <section className="page-header">
          <p className="eyebrow">Saved Listings</p>
          <h1 className="page-title max-w-3xl text-5xl">
            Your shortlist of campus finds.
          </h1>
          <p className="page-copy mt-4 max-w-2xl">
            Save interesting items while you compare options or wait to message
            the seller.
          </p>
        </section>

        {favorites.length === 0 ? (
          <section className="empty-state p-8">
            <h2 className="text-2xl font-semibold text-white">
              No saved listings yet.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-stone-400">
              Browse the marketplace and save items you want to revisit.
            </p>
            <Link href="/listings" className="button-primary mt-6">
              Browse listings
            </Link>
          </section>
        ) : (
          <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {favorites.map((favorite) => (
              <Link
                key={favorite.id}
                href={`/listings/${favorite.listing.id}`}
                className="section-panel p-6 transition hover:-translate-y-1 hover:border-[#f0b4ad]/30"
              >
                <div className="image-frame mb-6 h-52">
                  {favorite.listing.images[0] ? (
                    <Image
                      src={favorite.listing.images[0].url}
                      alt={
                        favorite.listing.images[0].altText ??
                        favorite.listing.title
                      }
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-stone-500">
                      No image uploaded
                    </div>
                  )}
                </div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-stone-500">
                      {favorite.listing.category}
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold text-white">
                      {favorite.listing.title}
                    </h2>
                  </div>
                  <span className="status-pill">
                    {listingStatusLabel[favorite.listing.status]}
                  </span>
                </div>

                <div className="mt-8 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-sm text-stone-400">Price</p>
                    <p className="mt-1 text-3xl font-semibold text-white">
                      {formatListingPrice(favorite.listing.price)}
                    </p>
                  </div>
                  <p className="text-sm text-stone-400">
                    {listingConditionOptions.find(
                      (option) => option.value === favorite.listing.condition,
                    )?.label ?? favorite.listing.condition}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-4 text-sm text-stone-400">
                  <span>Seller: {favorite.listing.seller.name}</span>
                  <span>Saved {favorite.createdAt.toLocaleDateString()}</span>
                </div>
              </Link>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
