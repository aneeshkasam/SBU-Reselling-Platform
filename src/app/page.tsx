import { MarketplaceBrowser } from "@/components/marketplace-browser";

type HomePageProps = {
  searchParams?: Promise<{
    q?: string;
    category?: string;
    condition?: string;
    sort?: string;
    minPrice?: string;
    maxPrice?: string;
  }>;
};

export default function HomePage({ searchParams }: HomePageProps) {
  return (
    <MarketplaceBrowser
      eyebrow="Marketplace"
      title="Find campus listings fast."
      description="Browse what students around Stony Brook are selling right now. Search by keyword, narrow by condition, sort the newest posts first, or dial in a price range."
      searchParams={searchParams}
    />
  );
}
