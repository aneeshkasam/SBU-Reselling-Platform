import Image from "next/image";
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
      <div className="header-inner">
        <div className="flex items-center gap-8">
          <Link href="/" className="brand-link">
            <span className="brand-badge">
              <Image
                src="/SeawolfMarketLogo.png"
                alt="Seawolf Market logo"
                width={42}
                height={42}
                className="brand-image"
                priority
              />
            </span>
            <span className="brand-copy">
              <span className="brand-title">Seawolf Market</span>
              <span className="brand-subtitle">
                Stony Brook Marketplace
              </span>
            </span>
          </Link>

          <nav className="site-nav" aria-label="Primary">
            {primaryLinks.map((link) => (
              <Link key={link.href} href={link.href} className="nav-link">
                {link.label}
              </Link>
            ))}
            {session?.user?.role === "ADMIN" ? (
              <Link href="/admin" className="nav-link">
                Admin controls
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
