import { ListingCondition, ListingStatus } from "@/generated/prisma/enums";

export const listingConditionOptions = [
  { value: ListingCondition.NEW, label: "New" },
  { value: ListingCondition.LIKE_NEW, label: "Like new" },
  { value: ListingCondition.GOOD, label: "Good" },
  { value: ListingCondition.FAIR, label: "Fair" },
  { value: ListingCondition.POOR, label: "Poor" },
] as const;

export const listingStatusLabel: Record<ListingStatus, string> = {
  [ListingStatus.DRAFT]: "Draft",
  [ListingStatus.ACTIVE]: "Active",
  [ListingStatus.RESERVED]: "Reserved",
  [ListingStatus.SOLD]: "Sold",
  [ListingStatus.REMOVED]: "Removed",
};

export const listingStatusOptions = [
  { value: ListingStatus.DRAFT, label: "Draft" },
  { value: ListingStatus.ACTIVE, label: "Active" },
  { value: ListingStatus.RESERVED, label: "Reserved" },
  { value: ListingStatus.SOLD, label: "Sold" },
  { value: ListingStatus.REMOVED, label: "Removed" },
] as const;

export const listingSortOptions = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "price_low", label: "Price: low to high" },
  { value: "price_high", label: "Price: high to low" },
] as const;

export const listingCategoryOptions = [
  "Textbooks",
  "Electronics",
  "Furniture",
  "Dorm Essentials",
  "School Supplies",
  "Clothing",
  "Shoes",
  "Appliances",
  "Bikes and Scooters",
  "Gaming",
  "Sports and Fitness",
  "Room Decor",
  "Tickets and Events",
  "Beauty and Personal Care",
  "Miscellaneous",
] as const;

export function formatListingPrice(price: { toString(): string }) {
  const numericPrice = Number(price.toString());

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(numericPrice);
}

export function parsePriceFilter(value?: string) {
  if (!value) {
    return null;
  }

  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed < 0) {
    return null;
  }

  return parsed.toFixed(2);
}
