import { redirect } from "next/navigation";

import { reportStatusLabel } from "@/lib/reports";
import { prisma } from "@/lib/prisma";
import { auth } from "../../../../auth";
import { ReviewReportForm } from "./review-report-form";

export default async function AdminReportsPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/sign-in");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const reports = await prisma.report.findMany({
    orderBy: {
      createdAt: "desc",
    },
    include: {
      reporter: {
        select: {
          name: true,
          email: true,
        },
      },
      listing: {
        select: {
          id: true,
          title: true,
        },
      },
      message: {
        select: {
          id: true,
          content: true,
        },
      },
    },
  });

  const activeReports = reports.filter(
    (report) => report.status === "OPEN" || report.status === "REVIEWING",
  );
  const reportHistory = reports.filter(
    (report) => report.status === "RESOLVED" || report.status === "DISMISSED",
  );

  return (
    <main className="page-shell">
      <div className="page-container flex flex-col gap-8">
        <section className="page-header">
          <p className="eyebrow">Admin Moderation</p>
          <h1 className="page-title max-w-4xl text-5xl">
            Review marketplace reports.
          </h1>
          <p className="page-copy mt-4 max-w-2xl">
            This is the moderation queue for listings and messages reported by
            users across the marketplace.
          </p>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <article className="stat-card p-6">
            <p className="text-sm text-stone-400">Active queue</p>
            <p className="mt-2 text-3xl font-semibold text-white">
              {activeReports.length}
            </p>
          </article>
          <article className="stat-card p-6">
            <p className="text-sm text-stone-400">History</p>
            <p className="mt-2 text-3xl font-semibold text-white">
              {reportHistory.length}
            </p>
          </article>
          <article className="stat-card p-6">
            <p className="text-sm text-stone-400">Total reports</p>
            <p className="mt-2 text-3xl font-semibold text-white">
              {reports.length}
            </p>
          </article>
        </section>

        {reports.length === 0 ? (
          <section className="empty-state p-8">
            <h2 className="text-2xl font-semibold text-white">
              No reports submitted yet.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-stone-400">
              Reports from listings and message threads will show up here.
            </p>
          </section>
        ) : (
          <>
            <section className="section-panel p-8">
              <h2 className="section-title">Active moderation queue</h2>
              {activeReports.length === 0 ? (
                <p className="mt-4 text-sm leading-7 text-stone-400">
                  No open or reviewing reports right now.
                </p>
              ) : (
                <div className="mt-6 grid gap-6">
                  {activeReports.map((report) => (
                    <article key={report.id} className="surface-card p-6">
                      <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="status-pill">
                              {reportStatusLabel[report.status]}
                            </span>
                            <span className="text-xs uppercase tracking-[0.2em] text-stone-500">
                              {report.reason}
                            </span>
                          </div>

                          <p className="text-sm text-stone-300">
                            Reporter: {report.reporter.name} ({report.reporter.email})
                          </p>

                          {report.listing ? (
                            <p className="text-sm text-stone-300">
                              Listing: {report.listing.title}
                            </p>
                          ) : null}

                          {report.message ? (
                            <div className="surface-card p-4">
                              <p className="eyebrow eyebrow-muted">Reported message</p>
                              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-stone-300">
                                {report.message.content}
                              </p>
                            </div>
                          ) : null}

                          {report.description ? (
                            <div className="surface-card p-4">
                              <p className="eyebrow eyebrow-muted">Reporter details</p>
                              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-stone-300">
                                {report.description}
                              </p>
                            </div>
                          ) : null}

                          <p className="text-sm text-stone-500">
                            Created: {report.createdAt.toLocaleString()}
                          </p>
                        </div>

                        <ReviewReportForm
                          reportId={report.id}
                          currentStatus={report.status}
                        />
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="section-panel p-8">
              <h2 className="section-title">Report history</h2>
              {reportHistory.length === 0 ? (
                <p className="mt-4 text-sm leading-7 text-stone-400">
                  No resolved or dismissed reports yet.
                </p>
              ) : (
                <div className="mt-6 grid gap-4">
                  {reportHistory.map((report) => (
                    <article key={report.id} className="surface-card p-6">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="status-pill">
                              {reportStatusLabel[report.status]}
                            </span>
                            <span className="text-xs uppercase tracking-[0.2em] text-stone-500">
                              {report.reason}
                            </span>
                          </div>
                          <p className="text-sm text-stone-300">
                            Reporter: {report.reporter.name} ({report.reporter.email})
                          </p>
                          {report.listing ? (
                            <p className="text-sm text-stone-300">
                              Listing: {report.listing.title}
                            </p>
                          ) : null}
                          <p className="text-sm text-stone-500">
                            Reviewed: {report.updatedAt.toLocaleString()}
                          </p>
                        </div>

                        <ReviewReportForm
                          reportId={report.id}
                          currentStatus={report.status}
                        />
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
