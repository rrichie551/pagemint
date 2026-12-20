import Link from "next/link";

export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#078c66" />
      <path d="M18 16h20a8 8 0 0 1 8 8v24H26a8 8 0 0 1-8-8V16z" fill="#ecfdf5" />
      <path d="M26 48a8 8 0 0 1-8-8V16" fill="none" stroke="#05281f" strokeWidth="3" strokeLinecap="round" />
      <path d="M30 26c6-6 12-3 12-3s1 7-6 11c-3 2-6 1-6 1s-2-5 0-9z" fill="#12ad7e" />
      <path d="M30 35l7-8" stroke="#ecfdf5" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className={`flex items-center gap-2 font-display text-xl font-bold tracking-tight ${light ? "text-white" : "text-ink"}`}>
      <LogoMark />
      <span>Pagemint</span>
    </Link>
  );
}
