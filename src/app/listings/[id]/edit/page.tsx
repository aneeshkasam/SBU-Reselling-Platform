import { notFound, redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { auth } from "../../../../../auth";
import { EditListingForm } from "./edit-listing-form";

type EditListingPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditListingPage({
  params,
}: EditListingPageProps) {
  const session = await auth();

  if (!session?.user) {
    redirect("/sign-in");
  }

  const { id } = await params;

  const listing = await prisma.listing.findUnique({
    where: { id },
    select: {
      id: true,
      sellerId: true,
      title: true,
      description: true,
      price: true,
      category: true,
      condition: true,
      status: true,
      images: {
        orderBy: {
          position: "asc",
        },
        select: {
          url: true,
        },
      },
    },
  });

  if (!listing || listing.sellerId !== session.user.id) {
    notFound();
  }

  return (
    <main className="page-shell">
      <div className="page-container grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="space-y-5">
          <p className="eyebrow">Edit Listing</p>
          <h1 className="page-title max-w-3xl">
            Update your seller listing.
          </h1>
          <p className="page-copy max-w-xl">
            Use this page to change the listing details, update availability, or
            remove the listing entirely.
          </p>
        </section>

        <section className="section-panel p-8">
          <EditListingForm
            listing={{
              ...listing,
              price: listing.price.toString(),
              imageUrls: listing.images.map((image) => image.url),
            }}
          />
        </section>
      </div>
    </main>
  );
}
