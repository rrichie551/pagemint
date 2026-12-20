export const APP_NAME = "Pagemint";
export const APP_TAGLINE = "Turn any idea into a finished, designed ebook in minutes.";

export function appUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

export const isProd = () => process.env.NODE_ENV === "production";
