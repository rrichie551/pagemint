import { Logo } from "@/components/Logo";
import { BookMockup } from "@/components/BookMockup";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col px-4 py-6 sm:px-10">
        <Logo />
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">{children}</div>
      </div>
      <div className="relative hidden overflow-hidden bg-mint-950 lg:flex lg:items-center lg:justify-center">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-mint-600/30" aria-hidden="true" />
        <div className="relative max-w-sm text-center text-white">
          <BookMockup title="Your Next Lead Magnet" subtitle="Planned, written and designed in minutes" className="mx-auto w-56 text-[13px]" />
          <p className="mt-12 font-display text-2xl font-bold">One sentence in. A designed PDF out.</p>
          <p className="mt-2 text-mint-100/80">Start with free credits. No card needed.</p>
        </div>
      </div>
    </div>
  );
}
