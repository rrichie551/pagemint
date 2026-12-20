import { describe, expect, it } from "vitest";
import { USE_CASES, HOME_FAQ } from "@/lib/usecases";
import { THEMES } from "@/lib/themes";
import { CATALOG, PLANS } from "@/lib/plans";

describe("landing page content", () => {
  it("has unique slugs and SEO-sized titles and descriptions", () => {
    expect(new Set(USE_CASES.map((u) => u.slug)).size).toBe(USE_CASES.length);
    for (const u of USE_CASES) {
      expect(u.metaTitle.length, u.slug).toBeLessThanOrEqual(70);
      expect(u.metaDescription.length, u.slug).toBeLessThanOrEqual(170);
      expect(u.ideas.length).toBeGreaterThanOrEqual(3);
      expect(u.faq.length).toBeGreaterThanOrEqual(3);
      for (const i of u.ideas) expect(i.length).toBeGreaterThanOrEqual(10); // valid as an ebook idea
    }
    expect(HOME_FAQ.length).toBeGreaterThanOrEqual(5);
  });
  it("never claims reviews or testimonials", () => {
    const all = JSON.stringify(USE_CASES) + JSON.stringify(HOME_FAQ);
    expect(all).not.toMatch(/testimonial|★|5 stars|trusted by \d/i);
  });
  it("keeps plans and prices consistent", () => {
    expect(THEMES.filter((t) => t.free).map((t) => t.id)).toEqual(["mint", "mono", "ocean"]);
    expect(PLANS.free.watermark).toBe(true);
    expect(CATALOG.starter_yearly.priceUsd).toBe(CATALOG.starter_monthly.priceUsd * 10);
    expect(CATALOG.pro_yearly.priceUsd).toBe(CATALOG.pro_monthly.priceUsd * 10);
  });
});
