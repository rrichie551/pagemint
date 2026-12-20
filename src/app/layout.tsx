import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource/fraunces/600.css";
import "@fontsource/fraunces/700.css";
import "./globals.css";
import { APP_NAME, APP_TAGLINE, appUrl } from "@/lib/config";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl()),
  title: { default: `${APP_NAME}: AI Ebook & Lead Magnet Generator`, template: `%s | ${APP_NAME}` },
  description: `${APP_TAGLINE} Plan, write and design lead magnets, guides, workbooks and checklists, then download a polished PDF.`,
  applicationName: APP_NAME,
  openGraph: { type: "website", siteName: APP_NAME, images: [{ url: "/images/og.png", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", images: ["/images/og.png"] },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#078c66", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
