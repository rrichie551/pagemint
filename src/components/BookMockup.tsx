import { getTheme } from "@/lib/themes";

export function BookMockup({
  title,
  subtitle,
  label = "Lead magnet",
  author,
  theme = "mint",
  className = "w-52",
}: {
  title: string;
  subtitle?: string;
  label?: string;
  author?: string;
  theme?: string;
  className?: string;
}) {
  const t = getTheme(theme);
  return (
    <div className={`book3d ${className}`} aria-hidden="true">
      <div className="book relative aspect-[3/4] w-full">
        <div className="spine rounded-l-sm" style={{ background: t.coverBg }} />
        <div
          className="absolute inset-0 overflow-hidden rounded-r-md rounded-l-sm shadow-[18px_22px_40px_-12px_rgba(0,0,0,0.45)]"
          style={{ background: t.coverBg, color: t.coverText }}
        >
          <div className="absolute -right-1/4 -top-1/4 h-3/4 w-3/4 rounded-full opacity-25" style={{ background: t.accent }} />
          <div className="absolute -bottom-1/4 -left-1/4 h-1/2 w-1/2 rounded-full opacity-15" style={{ background: t.accent }} />
          <div className="relative flex h-full flex-col p-[9%]">
            <div className="mt-[22%] text-[0.55em] font-semibold uppercase tracking-[0.2em] opacity-85">{label}</div>
            <div className="mt-2 h-1 w-1/5 rounded" style={{ background: t.accent }} />
            <div className="mt-3 font-display text-[1.25em] font-bold leading-[1.08]">{title}</div>
            {subtitle && <div className="mt-2 text-[0.62em] leading-snug opacity-90">{subtitle}</div>}
            {author && <div className="mt-auto text-[0.6em] font-semibold">{author}</div>}
          </div>
          <div className="absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-black/30 to-transparent" />
        </div>
      </div>
    </div>
  );
}
