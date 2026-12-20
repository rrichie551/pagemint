export type Theme = {
  id: string;
  name: string;
  free: boolean;
  coverBg: string;
  coverText: string;
  accent: string;
  ink: string;
  tint: string;
};

export const THEMES: Theme[] = [
  { id: "mint", name: "Mint", free: true, coverBg: "#0f3d33", coverText: "#ecfdf5", accent: "#10b981", ink: "#10241f", tint: "#ecfdf5" },
  { id: "mono", name: "Mono", free: true, coverBg: "#111827", coverText: "#f9fafb", accent: "#6b7280", ink: "#111827", tint: "#f3f4f6" },
  { id: "ocean", name: "Ocean", free: true, coverBg: "#0c4a6e", coverText: "#f0f9ff", accent: "#0ea5e9", ink: "#0b2536", tint: "#e0f2fe" },
  { id: "midnight", name: "Midnight Gold", free: false, coverBg: "#0b1026", coverText: "#fef3c7", accent: "#d4a017", ink: "#0b1026", tint: "#fef9e7" },
  { id: "coral", name: "Coral", free: false, coverBg: "#7c2d12", coverText: "#fff7ed", accent: "#f97316", ink: "#2a140a", tint: "#fff1e6" },
  { id: "plum", name: "Plum", free: false, coverBg: "#3b0764", coverText: "#faf5ff", accent: "#a855f7", ink: "#1e0b33", tint: "#f5ecff" },
  { id: "forest", name: "Forest", free: false, coverBg: "#14532d", coverText: "#f0fdf4", accent: "#65a30d", ink: "#11240f", tint: "#eef7e4" },
  { id: "blush", name: "Blush", free: false, coverBg: "#fce7f3", coverText: "#500724", accent: "#db2777", ink: "#3b0a1f", tint: "#fdf2f8" },
];

export function getTheme(id: string | null | undefined): Theme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

export const PAGE_SIZES = {
  letter: { label: "US Letter (8.5 × 11 in)", size: [612, 792] as [number, number] },
  a4: { label: "A4", size: [595.28, 841.89] as [number, number] },
  kdp6x9: { label: "6 × 9 in (Amazon KDP)", size: [432, 648] as [number, number] },
};
export type PageSizeId = keyof typeof PAGE_SIZES;
