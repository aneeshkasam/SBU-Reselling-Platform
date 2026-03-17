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
      eyebrow="Seawolf Marketplace"
      title="Buy and sell around campus without leaving Stony Brook."
      description="From textbooks and dorm essentials to electronics and event tickets, Seawolf Market helps students find what they need nearby, fast."
      variant="home"
      searchParams={searchParams}
    />
  );
}
