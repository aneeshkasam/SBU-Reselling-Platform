import { redirect } from "next/navigation";

import { auth } from "../../../../auth";
import { CreateListingForm } from "./create-listing-form";

export default async function NewListingPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/sign-in");
  }

  return (
    <main className="page-shell">
      <div className="page-container grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="space-y-5">
          <p className="eyebrow">Create Listing</p>
          <h1 className="page-title max-w-3xl">
            Publish something students can buy today.
          </h1>
          <p className="page-copy max-w-xl">
            This is the first seller workflow in the app. Right now it focuses
            on the core data we need: title, price, category, condition, and a
            strong description.
          </p>
        </section>

        <section className="section-panel p-8">
          <CreateListingForm />
        </section>
      </div>
    </main>
  );
}
