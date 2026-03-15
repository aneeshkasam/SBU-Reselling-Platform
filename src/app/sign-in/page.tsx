import { redirect } from "next/navigation";

import { auth } from "../../../auth";
import { SignInForm } from "./sign-in-form";

export default async function SignInPage() {
  const session = await auth();

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <main className="page-shell">
      <div className="page-container grid min-h-[80vh] items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="page-header">
          <p className="eyebrow">Welcome Back</p>
          <h1 className="page-title max-w-3xl">
            Sign in to the Stony Brook marketplace.
          </h1>
          <p className="page-copy max-w-xl">
            Access your listings, conversations, saved items, and seller tools
            with your verified Stony Brook email.
          </p>
        </section>

        <section className="section-panel p-8">
          <SignInForm />
        </section>
      </div>
    </main>
  );
}
