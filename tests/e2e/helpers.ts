import { expect, type Page } from "@playwright/test";

/** Fails if anything sticks out sideways, the most common way a page "breaks" on phones. */
export async function expectNoHorizontalOverflow(page: Page) {
  const result = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const offenders: string[] = [];
    for (const el of Array.from(document.querySelectorAll<HTMLElement>("body *"))) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const style = getComputedStyle(el);
      if (style.position === "fixed" || el.closest("[aria-hidden='true']") || el.closest(".overflow-x-auto") || el.closest(".overflow-hidden")) continue;
      if (r.right > vw + 1 || r.left < -1) offenders.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)} [${Math.round(r.left)}..${Math.round(r.right)}]`);
    }
    return { scroll: document.documentElement.scrollWidth, vw, offenders: offenders.slice(0, 5) };
  });
  expect(result.offenders, `elements wider than the ${result.vw}px screen`).toEqual([]);
  expect(result.scroll).toBeLessThanOrEqual(result.vw + 1);
}

export function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    // Next.js prefetches linked pages in the background; when a test jumps to another page with page.goto, Safari
    // reports those cancelled prefetches as "Load failed". Next falls back to a normal page load, so users never see it.
    if (m.type() === "error" && !/favicon|Failed to load resource.*(401|402|404)|Failed to fetch RSC payload.*Load failed/.test(m.text())) errors.push(`console: ${m.text()}`);
  });
  return errors;
}

export const uniqueEmail = (tag: string) => `${tag}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@e2e.dev`;
