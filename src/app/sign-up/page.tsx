import { redirect } from "next/navigation";

import { auth } from "../../../auth";
import { SignUpForm } from "./sign-up-form";

export default async function SignUpPage() {
  const session = await auth();

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <main className="page-shell">
      <div className="page-container grid min-h-[80vh] items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="page-header">
          <p className="eyebrow">Join The Marketplace</p>
          <h1 className="page-title max-w-3xl">
            Create your student account.
          </h1>
          <p className="page-copy max-w-xl">
            We only allow `@stonybrook.edu` addresses so buyer and seller access
            stays tied to real campus users.
          </p>
        </section>

        <section className="section-panel p-8">
          <SignUpForm />
        </section>
      </div>
    </main>
  );
}
