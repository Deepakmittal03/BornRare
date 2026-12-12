import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#7C3AED] font-display text-xs font-bold text-white">
                B
              </span>
              <span>BornRare</span>
            </Link>
            <p className="text-sm text-[var(--text-secondary)]">
              Discover How Rare You Are. Billions of people. One birthday identity.
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              Transparent birthday statistics backed by verified public datasets.
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Explore
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/discover" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">Discover My Rarity</Link></li>
              <li><Link href="/battle" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">Birthday Battle</Link></li>
              <li><Link href="/explore" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">Birthday Explorer</Link></li>
              <li><Link href="/leaderboard" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">Leaderboard</Link></li>
              <li><Link href="/history" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">On This Day</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Transparency
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/about" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">About BornRare</Link></li>
              <li><Link href="/data-sources" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">Data Sources</Link></li>
              <li><Link href="/methodology" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">Methodology</Link></li>
              <li><Link href="/learn/leap-day-rarity" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">February 29 Rarity</Link></li>
              <li><Link href="/learn/rarest-birthday" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">Rarest Birthday</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Privacy &amp; Support
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/privacy" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">Privacy Policy</Link></li>
              <li><Link href="/privacy/delete" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">Delete My Data</Link></li>
              <li><Link href="/terms" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">Terms &amp; Conditions</Link></li>
              <li><Link href="/contact" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">Contact</Link></li>
              <li><Link href="/feedback" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">Feedback</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--text-secondary)] sm:flex-row">
          <p>© {new Date().getFullYear()} BornRare. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a href="https://x.com" target="_blank" rel="noreferrer" className="hover:text-[var(--text-primary)]">X</a>
            <a href="https://www.linkedin.com" target="_blank" rel="noreferrer" className="hover:text-[var(--text-primary)]">LinkedIn</a>
            <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-[var(--text-primary)]">GitHub</a>
            <Link href="/admin/login" className="hover:text-[var(--text-primary)]">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
