import Image from "next/image";
import Link from "next/link";

import { ListingStatus } from "@/generated/prisma/enums";
import {
  listingCategoryOptions,
  formatListingPrice,
  listingConditionOptions,
  listingSortOptions,
  listingStatusLabel,
  parsePriceFilter,
} from "@/lib/listings";
import { prisma } from "@/lib/prisma";

type MarketplaceBrowserProps = {
  eyebrow: string;
  title: string;
  description: string;
  searchParams?: Promise<{
    q?: string;
    category?: string;
    condition?: string;
    sort?: string;
    minPrice?: string;
    maxPrice?: string;
  }>;
};

const sortOrderMap = {
  newest: { createdAt: "desc" },
  oldest: { createdAt: "asc" },
  price_low: { price: "asc" },
  price_high: { price: "desc" },
} as const;

export async function MarketplaceBrowser({
  eyebrow,
  title,
  description,
  searchParams,
}: MarketplaceBrowserProps) {
  const params = (await searchParams) ?? {};
  const query = params.q?.trim() ?? "";
  const category = params.category?.trim() ?? "";
  const condition = params.condition?.trim() ?? "";
  const minPrice = parsePriceFilter(params.minPrice);
  const maxPrice = parsePriceFilter(params.maxPrice);
  const sort =
    listingSortOptions.find((option) => option.value === params.sort)?.value ??
    "newest";

  const listings = await prisma.listing.findMany({
    where: {
      status: ListingStatus.ACTIVE,
      ...(query
        ? {
            OR: [
              {
                title: {
                  contains: query,
                  mode: "insensitive",
                },
              },
              {
                description: {
                  contains: query,
                  mode: "insensitive",
                },
              },
            ],
          }
        : {}),
      ...(category
        ? {
            category: {
              equals: category,
              mode: "insensitive",
            },
          }
        : {}),
      ...(condition
        ? {
            condition:
              condition as (typeof listingConditionOptions)[number]["value"],
          }
        : {}),
      ...((minPrice !== null || maxPrice !== null)
        ? {
            price: {
              ...(minPrice !== null ? { gte: minPrice } : {}),
              ...(maxPrice !== null ? { lte: maxPrice } : {}),
            },
          }
        : {}),
    },
    orderBy: sortOrderMap[sort],
    select: {
      id: true,
      title: true,
      category: true,
      condition: true,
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
      seller: {
        select: {
          name: true,
        },
      },
    },
  });

  return (
    <main className="page-shell">
      <div className="page-container flex flex-col gap-8">
        <section className="page-header page-header--split">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h1 className="page-title">{title}</h1>
            <p className="page-copy max-w-2xl">{description}</p>
          </div>
          <div className="page-header__actions">
            <Link href="/listings/new" className="button-primary">
              Sell an item
            </Link>
          </div>
        </section>

        <section className="section-panel p-6">
          <form className="grid gap-4 md:grid-cols-2 xl:grid-cols-[1.35fr_1fr_1fr_0.8fr_0.8fr_1fr_auto]">
            <input
              name="q"
              defaultValue={query}
              placeholder="Search by title or description"
              className="field-input"
            />
            <input
              name="category"
              defaultValue={category}
              placeholder="Category"
              list="marketplace-category-options"
              className="field-input"
            />
            <datalist id="marketplace-category-options">
              {listingCategoryOptions.map((categoryOption) => (
                <option key={categoryOption} value={categoryOption} />
              ))}
            </datalist>
            <select
              name="condition"
              defaultValue={condition}
              className="field-select"
            >
              <option value="">All conditions</option>
              {listingConditionOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <input
              name="minPrice"
              type="number"
              min="0"
              step="0.01"
              defaultValue={params.minPrice ?? ""}
              placeholder="Min price"
              className="field-input"
            />
            <input
              name="maxPrice"
              type="number"
              min="0"
              step="0.01"
              defaultValue={params.maxPrice ?? ""}
              placeholder="Max price"
              className="field-input"
            />
            <select
              name="sort"
              defaultValue={sort}
              className="field-select"
            >
              {listingSortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <button type="submit" className="button-primary">
              Search
            </button>
          </form>
        </section>

        {listings.length === 0 ? (
          <section className="empty-state p-8">
            <h2 className="text-2xl font-semibold text-white">
              No active listings matched this search.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-stone-400">
              Try a broader search, adjust your price range, or remove a filter.
            </p>
          </section>
        ) : (
          <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {listings.map((listing) => (
              <Link
                key={listing.id}
                href={`/listings/${listing.id}`}
                className="section-panel p-6 transition hover:-translate-y-1 hover:border-[#f0b4ad]/30"
              >
                <div className="image-frame mb-6 h-52">
                  {listing.images[0] ? (
                    <Image
                      src={listing.images[0].url}
                      alt={listing.images[0].altText ?? listing.title}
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
                      {listing.category}
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold text-white">
                      {listing.title}
                    </h2>
                  </div>
                  <span className="status-pill">
                    {listingStatusLabel[ListingStatus.ACTIVE]}
                  </span>
                </div>

                <div className="mt-8 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-sm text-stone-400">Price</p>
                    <p className="mt-1 text-3xl font-semibold text-white">
                      {formatListingPrice(listing.price)}
                    </p>
                  </div>
                  <p className="text-sm text-stone-400">
                    {listingConditionOptions.find(
                      (option) => option.value === listing.condition,
                    )?.label ?? listing.condition}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-4 text-sm text-stone-400">
                  <span>Seller: {listing.seller.name}</span>
                  <span>{listing.createdAt.toLocaleDateString()}</span>
                </div>
              </Link>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
