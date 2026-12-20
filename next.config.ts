import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  serverExternalPackages: ["pdfkit", "@electric-sql/pglite"],
  outputFileTracingIncludes: {
    "/api/ebooks/[id]/pdf": ["./assets/fonts/**", "./node_modules/pdfkit/js/**", "./node_modules/linebreak/dist/**", "./node_modules/fontkit/dist/**", "./node_modules/unicode-properties/dist/**"],
    "/**": ["./drizzle/**"],
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
