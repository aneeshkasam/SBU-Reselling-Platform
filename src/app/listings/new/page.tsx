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
      <div className="page-container">
        <section className="section-panel post-shell">
          <div className="post-header">
            <div className="post-heading">
              <p className="eyebrow">Create Listing</p>
              <h1 className="section-title mt-3">Post something worth clicking on</h1>
              <p className="page-copy mt-3 max-w-2xl">
                Add the essentials, write like a student would read it, and
                give buyers enough photos to trust what they are seeing.
              </p>
            </div>
          </div>

          <CreateListingForm />
        </section>
      </div>
    </main>
  );
}
