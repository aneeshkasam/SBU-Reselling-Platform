import { MarketplaceBrowser } from "@/components/marketplace-browser";

type ListingsPageProps = {
  searchParams?: Promise<{
    q?: string;
    category?: string;
    condition?: string;
    sort?: string;
    minPrice?: string;
    maxPrice?: string;
  }>;
};

export default function ListingsPage({ searchParams }: ListingsPageProps) {
  return (
    <MarketplaceBrowser
      eyebrow="Marketplace"
      title="Browse active campus listings."
      description="Search what other students are selling, sort by newest or oldest, and filter down to the price range and condition that fit what you need."
      searchParams={searchParams}
    />
  );
}
