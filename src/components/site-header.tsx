import Link from "next/link";

import { auth, signOut } from "../../auth";

const primaryLinks = [
  { href: "/listings", label: "Marketplace" },
  { href: "/saved", label: "Saved" },
  { href: "/messages", label: "Messages" },
];

export async function SiteHeader() {
  const session = await auth();

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <div className="flex items-center gap-8">
          <Link href="/" className="site-brand">
            <span className="site-brand__mark">SB</span>
            <span className="site-brand__text">
              <span className="site-brand__title">Seawolf Market</span>
              <span className="site-brand__subtitle">
                Stony Brook Marketplace
              </span>
            </span>
          </Link>

          <nav className="site-nav" aria-label="Primary">
            {primaryLinks.map((link) => (
              <Link key={link.href} href={link.href} className="site-nav__link">
                {link.label}
              </Link>
            ))}
            {session?.user?.role === "ADMIN" ? (
              <Link href="/admin/reports" className="site-nav__link">
                Admin
              </Link>
            ) : null}
          </nav>
        </div>

        <div className="site-actions">
          {session?.user ? (
            <>
              <Link href="/dashboard" className="button-secondary">
                Dashboard
              </Link>
              <form
                action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/sign-in" });
                }}
              >
                <button type="submit" className="button-primary">
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/sign-in" className="button-secondary">
                Sign in
              </Link>
              <Link href="/sign-up" className="button-primary">
                Create account
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
