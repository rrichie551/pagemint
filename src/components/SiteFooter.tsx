import Link from "next/link";
import { Logo } from "./Logo";
import { USE_CASES } from "@/lib/usecases";

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-mint-950 text-mint-100">
      <div className="container-x grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <Logo light />
          <p className="max-w-xs text-sm text-mint-200/80">Turn any idea into a finished, designed ebook or lead magnet in minutes.</p>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold text-white">Made for</h2>
          <ul className="space-y-2 text-sm">
            {USE_CASES.map((u) => (
              <li key={u.slug}>
                <Link href={`/for/${u.slug}`} className="hover:text-white">{u.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold text-white">Product</h2>
          <ul className="space-y-2 text-sm">
            <li><Link href="/pricing" className="hover:text-white">Pricing</Link></li>
            <li><Link href="/tools/ebook-title-generator" className="hover:text-white">Free ebook title generator</Link></li>
            <li><Link href="/try" className="hover:text-white">Free ebook outline generator</Link></li>
            <li><Link href="/signup" className="hover:text-white">Start free</Link></li>
            <li><Link href="/login" className="hover:text-white">Log in</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold text-white">Company</h2>
          <ul className="space-y-2 text-sm">
            <li><Link href="/affiliates" className="hover:text-white">Affiliate program</Link></li>
            <li><Link href="/terms" className="hover:text-white">Terms</Link></li>
            <li><Link href="/privacy" className="hover:text-white">Privacy</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="container-x py-6 text-xs text-mint-200/70">© {new Date().getFullYear()} Pagemint. All rights reserved.</p>
      </div>
    </footer>
  );
}
