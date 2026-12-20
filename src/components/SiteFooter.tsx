import Link from "next/link";
import { Logo } from "./Logo";
import { USE_CASES } from "@/lib/usecases";

export function SiteFooter() {
  return (
    <footer className="mt-32 border-t border-line text-ink-soft">
      <div className="container-x grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-xs text-sm text-ink-soft">Turn any idea into a finished, designed ebook or lead magnet in minutes.</p>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-medium text-ink">Made for</h2>
          <ul className="space-y-2 text-sm">
            {USE_CASES.map((u) => (
              <li key={u.slug}>
                <Link href={`/for/${u.slug}`} className="hover:text-ink">{u.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-medium text-ink">Product</h2>
          <ul className="space-y-2 text-sm">
            <li><Link href="/pricing" className="hover:text-ink">Pricing</Link></li>
            <li><Link href="/tools/ebook-title-generator" className="hover:text-ink">Free ebook title generator</Link></li>
            <li><Link href="/try" className="hover:text-ink">Free ebook outline generator</Link></li>
            <li><Link href="/signup" className="hover:text-ink">Start free</Link></li>
            <li><Link href="/login" className="hover:text-ink">Log in</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-medium text-ink">Company</h2>
          <ul className="space-y-2 text-sm">
            <li><Link href="/affiliates" className="hover:text-ink">Affiliate program</Link></li>
            <li><Link href="/terms" className="hover:text-ink">Terms</Link></li>
            <li><Link href="/privacy" className="hover:text-ink">Privacy</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="container-x py-6 text-xs text-ink-soft/80">© {new Date().getFullYear()} Pagemint. All rights reserved.</p>
      </div>
    </footer>
  );
}
