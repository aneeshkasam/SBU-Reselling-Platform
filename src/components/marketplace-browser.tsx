import Image from "next/image";
import Link from "next/link";

import { Prisma } from "@/generated/prisma/client";
import { ListingStatus } from "@/generated/prisma/enums";
import {
  formatListingPrice,
  listingCategoryOptions,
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
  variant?: "home" | "listings";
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
} satisfies Record<
  (typeof listingSortOptions)[number]["value"],
  Prisma.ListingOrderByWithRelationInput
>;

const listingGridClass = "grid gap-5 md:grid-cols-2 xl:grid-cols-3";
const listingCardClass =
  "marketplace-card section-panel p-6 transition hover:-translate-y-1 hover:border-[#f0b4ad]/60";
const imageFallbackClass =
  "flex h-full items-center justify-center text-sm text-stone-500";
const listingCardTopClass = "flex items-start justify-between gap-4";
const listingCategoryClass = "text-xs uppercase tracking-[0.2em] text-stone-500";
const listingTitleClass = "mt-2 text-2xl font-semibold text-white";
const listingPriceRowClass = "mt-8 flex items-end justify-between gap-4";
const listingLabelClass = "text-sm text-stone-400";
const listingPriceClass = "mt-1 text-3xl font-semibold text-white";
const listingFooterClass =
  "mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-4 text-sm text-stone-400";
const emptyStateTextClass = "mt-4 max-w-2xl text-sm leading-7 text-stone-500";

export async function MarketplaceBrowser({
  eyebrow,
  title,
  description,
  variant = "listings",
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

  const where: Prisma.ListingWhereInput = {
    status: ListingStatus.ACTIVE,
  };

  if (query) {
    where.OR = [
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
    ];
  }

  if (category) {
    where.category = {
      equals: category,
      mode: "insensitive",
    };
  }

  if (condition) {
    where.condition =
      condition as (typeof listingConditionOptions)[number]["value"];
  }

  if (minPrice !== null || maxPrice !== null) {
    where.price = {
      ...(minPrice !== null ? { gte: new Prisma.Decimal(minPrice) } : {}),
      ...(maxPrice !== null ? { lte: new Prisma.Decimal(maxPrice) } : {}),
    };
  }

  const [listings, activeListingCount, topCategories] = await Promise.all([
    prisma.listing.findMany({
      where,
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
    }),
    prisma.listing.count({
      where: {
        status: ListingStatus.ACTIVE,
      },
    }),
    prisma.listing.groupBy({
      by: ["category"],
      where: {
        status: ListingStatus.ACTIVE,
      },
      _count: {
        category: true,
      },
      orderBy: {
        _count: {
          category: "desc",
        },
      },
      take: 4,
    }),
  ]);

  const quickCategories = [
    ...new Set([
      ...topCategories.map((entry) => entry.category),
      ...listingCategoryOptions.slice(0, 6),
    ]),
  ].slice(0, 6);

  const isHome = variant === "home";
  const hasFilters =
    Boolean(query) ||
    Boolean(category) ||
    Boolean(condition) ||
    Boolean(minPrice) ||
    Boolean(maxPrice) ||
    sort !== "newest";
  const isMarketplaceEmpty = activeListingCount === 0;

  const filterResetHref = isHome ? "/" : "/listings";

  const searchForm = (
    <>
      <label className="marketplace-field field-wide">
        <span className="field-label">Search</span>
        <input
          name="q"
          defaultValue={query}
          placeholder="Textbooks, lamp, calculator, mini fridge..."
          className="field-input"
        />
      </label>
      <label className="marketplace-field">
        <span className="field-label">Category</span>
        <input
          name="category"
          defaultValue={category}
          placeholder="Pick or type a category"
          list="marketplace-category-options"
          className="field-input"
        />
      </label>
      <datalist id="marketplace-category-options">
        {listingCategoryOptions.map((categoryOption) => (
          <option key={categoryOption} value={categoryOption} />
        ))}
      </datalist>
      <label className="marketplace-field">
        <span className="field-label">Condition</span>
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
      </label>
      <label className="marketplace-field">
        <span className="field-label">Min price</span>
        <input
          name="minPrice"
          type="number"
          min="0"
          step="0.01"
          defaultValue={params.minPrice ?? ""}
          placeholder="0"
          className="field-input"
        />
      </label>
      <label className="marketplace-field">
        <span className="field-label">Max price</span>
        <input
          name="maxPrice"
          type="number"
          min="0"
          step="0.01"
          defaultValue={params.maxPrice ?? ""}
          placeholder="250"
          className="field-input"
        />
      </label>
      <label className="marketplace-field">
        <span className="field-label">Sort by</span>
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
      </label>
      <div className="search-actions search-actions-inline search-actions-compact">
        <button type="submit" className="button-primary">
          Search
        </button>
        {hasFilters ? (
          <Link href={filterResetHref} className="button-secondary">
            Clear
          </Link>
        ) : null}
      </div>
    </>
  );

  const listingsGrid = (
    <section className={listingGridClass}>
      {listings.map((listing) => (
        <Link
          key={listing.id}
          href={`/listings/${listing.id}`}
          className={listingCardClass}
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
              <div className={imageFallbackClass}>
                No image uploaded
              </div>
            )}
          </div>

          <div className={listingCardTopClass}>
            <div>
              <p className={listingCategoryClass}>
                {listing.category}
              </p>
              <h2 className={listingTitleClass}>
                {listing.title}
              </h2>
            </div>
            <span className="status-pill">
              {listingStatusLabel[ListingStatus.ACTIVE]}
            </span>
          </div>

          <div className={listingPriceRowClass}>
            <div>
              <p className={listingLabelClass}>Price</p>
              <p className={listingPriceClass}>
                {formatListingPrice(listing.price)}
              </p>
            </div>
            <p className={listingLabelClass}>
              {listingConditionOptions.find(
                (option) => option.value === listing.condition,
              )?.label ?? listing.condition}
            </p>
          </div>

          <div className={listingFooterClass}>
            <span>Seller: {listing.seller.name}</span>
            <span>{listing.createdAt.toLocaleDateString()}</span>
          </div>
        </Link>
      ))}
    </section>
  );

  return (
    <main className="page-shell">
      <div className="page-container flex flex-col gap-8">
        {isHome ? (
          <section className="section-panel home-marketplace">
            <div className="home-hero">
              <div className="home-intro">
                <p className="eyebrow">{eyebrow}</p>
                <h1 className="page-title">{title}</h1>
                <p className="page-copy max-w-2xl">{description}</p>

                <div className="home-meta">
                  <div className="home-stats">
                    <article className="marketplace-stat">
                      <span className="stat-value">
                        {activeListingCount}
                      </span>
                      <span className="stat-label">
                        Active listings
                      </span>
                    </article>
                    <article className="marketplace-stat">
                      <span className="stat-value">
                        {topCategories.length}
                      </span>
                      <span className="stat-label">
                        Popular categories
                      </span>
                    </article>
                    <article className="marketplace-stat">
                      <span className="stat-value">
                        {listingCategoryOptions.length}
                      </span>
                      <span className="stat-label">
                        Browseable categories
                      </span>
                    </article>
                  </div>
                </div>
              </div>

              <aside className="home-side">
                <div className="home-side-top">
                  <p className="pill">Built for Stony Brook students</p>
                </div>
                <h2 className="section-title mt-5">Quick browse</h2>
                <p className="mt-3 text-sm leading-7 text-stone-500">
                  Start with the categories students look for most often.
                </p>
                <div className="marketplace-chip-row mt-5">
                  {quickCategories.map((categoryOption) => (
                    <Link
                      key={categoryOption}
                      href={`/?category=${encodeURIComponent(categoryOption)}`}
                      className="marketplace-chip"
                    >
                      {categoryOption}
                    </Link>
                  ))}
                </div>
              </aside>

              <div className="home-actions">
                <Link href="/messages" className="button-secondary">
                  Open messages
                </Link>
                <div className="sell-box">
                  <p className="sell-copy">
                    Have anything to sell? You&apos;re one click away.
                  </p>
                  <Link
                    href="/listings/new"
                    className="button-primary sell-button"
                  >
                    Sell an item
                  </Link>
                </div>
              </div>
            </div>

            <div className="home-search-section">
              <div className="home-search-copy">
                <div>
                  <p className="eyebrow eyebrow-muted">Search the marketplace</p>
                  <h2 className="section-title mt-3">Search listings near you</h2>
                </div>
                <p className="page-copy max-w-xl">
                  Search by keyword, filter by category or condition, then sort
                  by newest, oldest, or price.
                </p>
              </div>

              <form className="search-form search-form-home">
                {searchForm}
              </form>
            </div>

            <div className="home-results-section">
              {listings.length === 0 ? (
                <section className="marketplace-empty">
                  <div>
                    <p className="eyebrow eyebrow-muted">
                      {hasFilters ? "Nothing matched yet" : "Marketplace"}
                    </p>
                    <h2 className="section-title mt-3">
                      {hasFilters
                        ? "No active listings matched this search."
                        : "No listings posted yet."}
                    </h2>
                    <p className={emptyStateTextClass}>
                      {hasFilters
                        ? "Try a broader search, remove a filter, or be the first person to post what other students are looking for."
                        : "Once students start posting items, they will show up here automatically. Be the first to list something for campus buyers."}
                    </p>
                  </div>
                  <div className="header-actions">
                    {hasFilters && !isMarketplaceEmpty ? (
                      <Link href="/" className="button-secondary">
                        Browse all listings
                      </Link>
                    ) : null}
                    <Link href="/listings/new" className="button-primary">
                      Post your item
                    </Link>
                  </div>
                </section>
              ) : (
                <>
                  <div className="home-results-head">
                    <div>
                      <p className="eyebrow eyebrow-muted">Available now</p>
                      <h2 className="section-title mt-3">
                        {listings.length} listing
                        {listings.length === 1 ? "" : "s"} ready to browse
                      </h2>
                    </div>
                    <Link href="/listings/new" className="button-secondary">
                      Post something new
                    </Link>
                  </div>
                  {listingsGrid}
                </>
              )}
            </div>
          </section>
        ) : (
          <>
            <section className="page-header split-header">
              <div>
                <p className="eyebrow">{eyebrow}</p>
                <h1 className="page-title">{title}</h1>
                <p className="page-copy max-w-2xl">{description}</p>
              </div>
              <div className="header-actions">
                <Link href="/listings/new" className="button-primary">
                  Sell an item
                </Link>
              </div>
            </section>

            <section className="section-panel marketplace-search p-6">
              <div className="search-heading">
                <div>
                  <p className="eyebrow eyebrow-muted">Search the marketplace</p>
                  <h2 className="section-title mt-3">
                    Find what students near you are actually selling
                  </h2>
                </div>
                <p className="page-copy max-w-xl">
                  Search by keyword, filter by category or condition, then sort by
                  newest, oldest, or price. Keep it broad to explore more listings.
                </p>
              </div>

              <form className="search-form">{searchForm}</form>
            </section>

            {listings.length === 0 ? (
              <section className="empty-state marketplace-empty p-8">
                <div>
                  <p className="eyebrow eyebrow-muted">
                    {hasFilters ? "Nothing matched yet" : "Marketplace"}
                  </p>
                  <h2 className="section-title mt-3">
                    {hasFilters
                      ? "No active listings matched this search."
                      : "No listings posted yet."}
                  </h2>
                  <p className={emptyStateTextClass}>
                    {hasFilters
                      ? "Try a broader search, remove a filter, or be the first person to post what other students are looking for."
                      : "Once students start posting items, they will show up here automatically. Be the first to list something for campus buyers."}
                  </p>
                </div>
                <div className="header-actions">
                  {!isMarketplaceEmpty ? (
                    <Link href="/listings" className="button-secondary">
                      Browse all listings
                    </Link>
                  ) : null}
                  <Link href="/listings/new" className="button-primary">
                    Post your item
                  </Link>
                </div>
              </section>
            ) : (
              listingsGrid
            )}
          </>
        )}
      </div>
    </main>
  );
}
