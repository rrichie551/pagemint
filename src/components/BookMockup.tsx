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
        <div
          className="absolute inset-0 overflow-hidden rounded-[3px_8px_8px_3px] shadow-[0_1px_1px_rgba(0,0,0,0.08),0_24px_40px_-16px_rgba(16,32,28,0.45)]"
          style={{ background: t.coverBg, color: t.coverText }}
        >
          <div className="absolute -right-[30%] -top-[22%] h-[70%] w-[90%] rounded-full opacity-20" style={{ background: t.accent }} />
          <div className="relative flex h-full flex-col p-[10%]">
            <div className="mt-[24%] text-[0.5em] font-medium uppercase tracking-[0.22em] opacity-80">{label}</div>
            <div className="mt-[0.6em] h-[2px] w-[18%] rounded" style={{ background: t.accent }} />
            <div className="mt-[0.7em] font-display text-[1.2em] font-semibold leading-[1.1] tracking-[-0.01em]">{title}</div>
            {subtitle && <div className="mt-[0.6em] text-[0.58em] leading-snug opacity-80">{subtitle}</div>}
            {author && <div className="mt-auto text-[0.56em] font-medium opacity-90">{author}</div>}
          </div>
          {/* spine shading and page edge */}
          <div className="absolute inset-y-0 left-0 w-[7%] bg-gradient-to-r from-black/35 via-black/10 to-transparent" />
          <div className="absolute inset-y-0 left-[3%] w-px bg-white/15" />
        </div>
      </div>
    </div>
  );
}
