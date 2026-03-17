import Link from "next/link";
import { redirect } from "next/navigation";

import { reportStatusLabel } from "@/lib/reports";
import { formatListingPrice, listingStatusLabel } from "@/lib/listings";
import { prisma } from "@/lib/prisma";
import { auth } from "../../../auth";
import { ModerateListingForm } from "./moderate-listing-form";
import { UpdateUserRoleForm } from "./update-user-role-form";

export default async function AdminDashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/sign-in");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const [
    totalUsers,
    activeListings,
    pendingVerifications,
    openReports,
    flaggedListings,
    users,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.listing.count({
      where: {
        status: "ACTIVE",
      },
    }),
    prisma.studentVerification.count({
      where: {
        status: "PENDING",
      },
    }),
    prisma.report.count({
      where: {
        status: {
          in: ["OPEN", "REVIEWING"],
        },
      },
    }),
    prisma.listing.findMany({
      where: {
        reports: {
          some: {},
        },
      },
      orderBy: {
        updatedAt: "desc",
      },
      take: 8,
      select: {
        id: true,
        title: true,
        category: true,
        price: true,
        status: true,
        seller: {
          select: {
            name: true,
            email: true,
          },
        },
        reports: {
          orderBy: {
            createdAt: "desc",
          },
          select: {
            id: true,
            reason: true,
            status: true,
            createdAt: true,
          },
        },
      },
    }),
    prisma.user.findMany({
      orderBy: {
        createdAt: "desc",
      },
      take: 8,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        verificationStatus: true,
        _count: {
          select: {
            listings: true,
          },
        },
      },
    }),
  ]);

  return (
    <main className="page-shell">
      <div className="page-container flex flex-col gap-8">
        <section className="page-header split-header">
          <div>
            <p className="eyebrow">Admin Control Panel</p>
            <h1 className="page-title max-w-4xl text-5xl">
              Manage marketplace activity from one place.
            </h1>
            <p className="page-copy mt-4 max-w-3xl">
              Review flagged listings, adjust user roles, and jump into
              verification or reports without hopping across separate pages.
            </p>
          </div>
          <div className="header-actions">
            <Link href="/admin/reports" className="button-secondary">
              Open reports queue
            </Link>
            <Link href="/admin/verifications" className="button-secondary">
              Review verifications
            </Link>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <article className="stat-card p-6">
            <p className="text-sm text-stone-400">Users</p>
            <p className="mt-2 text-3xl font-semibold text-white">{totalUsers}</p>
          </article>
          <article className="stat-card p-6">
            <p className="text-sm text-stone-400">Active listings</p>
            <p className="mt-2 text-3xl font-semibold text-white">{activeListings}</p>
          </article>
          <article className="stat-card p-6">
            <p className="text-sm text-stone-400">Pending verifications</p>
            <p className="mt-2 text-3xl font-semibold text-white">{pendingVerifications}</p>
          </article>
          <article className="stat-card p-6">
            <p className="text-sm text-stone-400">Open reports</p>
            <p className="mt-2 text-3xl font-semibold text-white">{openReports}</p>
          </article>
        </section>

        <section className="section-panel p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="eyebrow eyebrow-muted">Flagged listings</p>
              <h2 className="mt-3 text-3xl text-white">
                Review and act on reported listings
              </h2>
            </div>
            <Link href="/admin/reports" className="button-secondary">
              See full report history
            </Link>
          </div>

          {flaggedListings.length === 0 ? (
            <div className="empty-state mt-6 p-6">
              <p className="text-lg text-white">No flagged listings right now.</p>
              <p className="mt-2 max-w-xl text-sm leading-7 text-stone-400">
                Reported listings will appear here so admins can review or
                remove them directly from the dashboard.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid gap-5">
              {flaggedListings.map((listing) => {
                const openListingReports = listing.reports.filter(
                  (report) =>
                    report.status === "OPEN" || report.status === "REVIEWING",
                );

                return (
                  <article key={listing.id} className="surface-card p-6">
                    <div className="admin-listing">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="status-pill">
                            {listingStatusLabel[listing.status]}
                          </span>
                          <span className="text-xs uppercase tracking-[0.2em] text-stone-500">
                            {listing.category}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-2xl font-semibold text-white">
                            {listing.title}
                          </h3>
                          <p className="mt-2 text-sm text-stone-300">
                            Seller: {listing.seller.name} ({listing.seller.email})
                          </p>
                        </div>

                        <div className="admin-meta-row">
                          <p className="text-sm text-stone-300">
                            Price: {formatListingPrice(listing.price)}
                          </p>
                          <p className="text-sm text-stone-300">
                            Reports: {listing.reports.length}
                          </p>
                        </div>

                        <div className="report-pill-row">
                          {listing.reports.slice(0, 3).map((report) => (
                            <span key={report.id} className="pill">
                              {report.reason.toLowerCase().replaceAll("_", " ")} ·{" "}
                              {reportStatusLabel[report.status]}
                            </span>
                          ))}
                        </div>

                        <div className="admin-action-row">
                          <Link
                            href={`/listings/${listing.id}`}
                            className="button-secondary"
                          >
                            View listing
                          </Link>
                          <Link
                            href="/admin/reports"
                            className="button-secondary"
                          >
                            Open reports
                          </Link>
                        </div>
                      </div>

                      <div className="admin-stack-actions">
                        <p className="text-sm text-stone-400">
                          {openListingReports.length > 0
                            ? `${openListingReports.length} open report${openListingReports.length === 1 ? "" : "s"} need action`
                            : "All related reports are already reviewed."}
                        </p>
                        <ModerateListingForm
                          listingId={listing.id}
                          isRemoved={listing.status === "REMOVED"}
                        />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="section-panel p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="eyebrow eyebrow-muted">Users</p>
              <h2 className="mt-3 text-3xl text-white">
                Manage account roles
              </h2>
            </div>
          </div>

          <div className="mt-6 grid gap-4">
            {users.map((user) => (
              <article key={user.id} className="surface-card p-6">
                <div className="admin-user">
                  <div>
                    <h3 className="text-xl font-semibold text-white">
                      {user.name}
                    </h3>
                    <p className="mt-2 text-sm text-stone-300">{user.email}</p>
                    <div className="admin-meta-row mt-3">
                      <span className="pill">{user.role}</span>
                      <span className="pill">{user.verificationStatus}</span>
                      <p className="text-sm text-stone-400">
                        Listings: {user._count.listings}
                      </p>
                    </div>
                  </div>

                  <UpdateUserRoleForm
                    userId={user.id}
                    currentRole={user.role}
                  />
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
