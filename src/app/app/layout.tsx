import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { Logo } from "@/components/Logo";
import { PLANS } from "@/lib/plans";
import { LogoutButton } from "./LogoutButton";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false } };

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b border-black/5 bg-white/90 backdrop-blur">
        <div className="container-x flex h-16 items-center justify-between gap-3">
          <Logo href="/app" />
          <nav className="flex items-center gap-1 text-sm sm:gap-2" aria-label="Account">
            <Link href="/app/billing" className="rounded-full bg-mint-50 px-3 py-2 font-semibold text-mint-800 ring-1 ring-mint-200" data-testid="credit-balance">
              <span className="sr-only">Credits: </span>
              {user.credits} <span className="hidden sm:inline">credits</span>
            </Link>
            <Link href="/app" className="hidden rounded-full px-3 py-2 font-medium hover:bg-black/5 sm:inline-block">My ebooks</Link>
            <Link href="/app/billing" className="hidden rounded-full px-3 py-2 font-medium hover:bg-black/5 sm:inline-block">{PLANS[user.plan].name} plan</Link>
            <LogoutButton />
          </nav>
        </div>
      </header>
      <main className="container-x py-8 sm:py-10">{children}</main>
    </div>
  );
}
