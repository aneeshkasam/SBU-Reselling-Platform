import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { auth } from "../../../../auth";
import { ReviewForm } from "./review-form";

export default async function AdminVerificationsPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/sign-in");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const verifications = await prisma.studentVerification.findMany({
    orderBy: {
      submittedAt: "asc",
    },
    include: {
      user: {
        select: {
          name: true,
          email: true,
          role: true,
          verificationStatus: true,
        },
      },
    },
  });

  const pendingVerifications = verifications.filter(
    (verification) => verification.status === "PENDING",
  );
  const reviewedVerifications = verifications.filter(
    (verification) => verification.status !== "PENDING",
  );

  return (
    <main className="page-shell">
      <div className="page-container flex flex-col gap-8">
        <section className="page-header">
          <p className="eyebrow">Admin</p>
          <h1 className="page-title max-w-4xl text-5xl">
            Review student verification requests.
          </h1>
          <p className="page-copy mt-4 max-w-2xl">
            Review pending students, approve or reject them, and leave an
            optional note that keeps the verification process accountable.
          </p>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <article className="stat-card p-6">
            <p className="text-sm text-stone-400">Pending</p>
            <p className="mt-2 text-3xl font-semibold text-white">
              {pendingVerifications.length}
            </p>
          </article>
          <article className="stat-card p-6">
            <p className="text-sm text-stone-400">Reviewed</p>
            <p className="mt-2 text-3xl font-semibold text-white">
              {reviewedVerifications.length}
            </p>
          </article>
          <article className="stat-card p-6">
            <p className="text-sm text-stone-400">Total requests</p>
            <p className="mt-2 text-3xl font-semibold text-white">
              {verifications.length}
            </p>
          </article>
        </section>

        <section className="section-panel p-8">
          <h2 className="section-title">Pending requests</h2>
          {pendingVerifications.length === 0 ? (
            <p className="mt-4 text-sm leading-7 text-stone-400">
              No pending verification requests right now.
            </p>
          ) : (
            <div className="mt-6 grid gap-6">
              {pendingVerifications.map((verification) => (
                <article key={verification.id} className="surface-card p-6">
                  <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
                    <div className="space-y-2">
                      <p className="eyebrow eyebrow-muted">Request details</p>
                      <h3 className="text-3xl text-white">
                        {verification.user.name}
                      </h3>
                      <p className="text-sm text-stone-300">
                        Account email: {verification.user.email}
                      </p>
                      <p className="text-sm text-stone-300">
                        School email: {verification.schoolEmail}
                      </p>
                      <p className="text-sm text-stone-300">
                        Submitted: {verification.submittedAt.toLocaleString()}
                      </p>
                    </div>
                    <ReviewForm verificationId={verification.id} />
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="section-panel p-8">
          <h2 className="section-title">Reviewed history</h2>
          {reviewedVerifications.length === 0 ? (
            <p className="mt-4 text-sm leading-7 text-stone-400">
              No reviewed requests yet.
            </p>
          ) : (
            <div className="mt-6 grid gap-4">
              {reviewedVerifications.map((verification) => (
                <article key={verification.id} className="surface-card p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-lg font-semibold text-white">
                        {verification.user.name}
                      </p>
                      <p className="mt-1 text-sm text-stone-300">
                        {verification.schoolEmail}
                      </p>
                    </div>
                    <span className="status-pill">{verification.status}</span>
                  </div>
                  <p className="mt-3 text-sm leading-7 text-stone-400">
                    Reviewed: {verification.reviewedAt?.toLocaleString() ?? "N/A"}
                  </p>
                  {verification.reviewerNote ? (
                    <p className="mt-2 text-sm leading-7 text-stone-300">
                      Note: {verification.reviewerNote}
                    </p>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
