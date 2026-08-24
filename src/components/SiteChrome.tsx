"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";

/**
 * Site header + footer wrapper. On "bare" routes (e.g. the full-screen
 * Figma-canvas hero) the standard nav and footer are hidden so the page can
 * own the whole viewport. Everywhere else the normal chrome renders.
 */
const BARE_ROUTES = ["/hero-test"];

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const bare = BARE_ROUTES.some(
    (r) => pathname === r || pathname.startsWith(`${r}/`)
  );

  if (bare) return <>{children}</>;

  return (
    <>
      <header className="sticky top-0 z-40 backdrop-blur-md bg-white/70 dark:bg-neutral-950/70 border-b border-neutral-200/60 dark:border-neutral-800/60">
        <nav className="mx-auto max-w-5xl px-6 h-14 flex items-center justify-between">
          <Link
            href="/"
            className="font-medium tracking-tight hover:opacity-80 transition-opacity"
          >
            Vidhan Dubey
          </Link>
          <div className="flex items-center gap-6 text-sm text-neutral-600 dark:text-neutral-400">
            <Link href="/#work" className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors">
              Work
            </Link>
            <Link href="/about" className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors">
              About
            </Link>
            <Link href="/contact" className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors">
              Contact
            </Link>
            <ThemeToggle />
          </div>
        </nav>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-neutral-200/60 dark:border-neutral-800/60 mt-24">
        <div className="mx-auto max-w-5xl px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-neutral-500">
          <p>© {new Date().getFullYear()} Vidhan Dubey</p>
          <a
            href="mailto:vidhandubey03@gmail.com"
            className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
          >
            vidhandubey03@gmail.com
          </a>
        </div>
      </footer>
    </>
  );
}
