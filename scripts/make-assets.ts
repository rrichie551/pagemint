/**
 * Builds product screenshots and marketing images from the real app.
 *   1. npm run build && sh scripts/prepare-standalone.sh
 *   2. PORT=3300 sh scripts/start-test-server.sh &
 *   3. ASSETS_BASE=http://127.0.0.1:3300 npm run assets
 * Writes to public/images (used by the site) and marketing/images (for social posts, Pinterest, Product Hunt).
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { chromium, type Browser, type BrowserContext } from "playwright-core";
import { DEMO } from "./demo/demo-ebook";
import { templates } from "./demo/templates";

const ROOT = path.resolve(__dirname, "..");
const BASE = process.env.ASSETS_BASE ?? "http://127.0.0.1:3300";
const SHOTS = path.join(ROOT, "marketing/images/screenshots");
const OUT = path.join(ROOT, "marketing/images");
const PUB = path.join(ROOT, "public/images");
for (const d of [SHOTS, OUT, PUB]) fs.mkdirSync(d, { recursive: true });

async function launch(): Promise<Browser> {
  let executablePath = process.env.CHROMIUM_PATH;
  if (!executablePath) {
    try {
      executablePath = await (await import("@sparticuz/chromium")).default.executablePath();
    } catch {
      /* fall back to Playwright's own browser */
    }
  }
  return chromium.launch({ executablePath, args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"] });
}

async function seed(ctx: BrowserContext) {
  const email = `demo-${Date.now()}@pagemint.dev`;
  const r = ctx.request;
  const ok = async <T extends { ok(): boolean; text(): Promise<string> }>(p: Promise<T>): Promise<T> => {
    const res = await p;
    if (!res.ok()) throw new Error(await res.text());
    return res;
  };
  await ok(r.post(`${BASE}/api/auth/signup`, { data: { email, password: "demo-password-1", name: DEMO.authorName } }));
  const created = await (await ok(r.post(`${BASE}/api/ebooks`, { data: { idea: DEMO.idea, kind: "lead_magnet", chapterCount: 5, audience: "New coaches", theme: "mint" } }))).json();
  const id: string = created.ebook.id;
  await ok(
    r.patch(`${BASE}/api/ebooks/${id}`, {
      data: {
        title: DEMO.title,
        subtitle: DEMO.subtitle,
        outline: DEMO.chapters.map((c) => ({ title: c.title, summary: c.summary, keyPoints: [] })),
        authorName: DEMO.authorName,
        ctaTitle: DEMO.ctaTitle,
        ctaText: DEMO.ctaText,
        ctaUrl: DEMO.ctaUrl,
      },
    }),
  );
  // A second, half-written book so the dashboard looks lived in.
  const second = await (await ok(r.post(`${BASE}/api/ebooks`, { data: { idea: "A beginner's guide to balcony vegetable gardens for renters", kind: "guide", chapterCount: 4, theme: "ocean" } }))).json();
  await ok(r.patch(`${BASE}/api/ebooks/${second.ebook.id}`, { data: { title: "Balcony Gardens for Renters", subtitle: "Grow food in small spaces" } }));
  await ok(r.post(`${BASE}/api/ebooks/${second.ebook.id}/chapters/0`));
  return { id, email, request: r };
}

async function main() {
  const browser = await launch();
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const { id, request } = await seed(desktop);
  // Chapters need an outline first; write them as your own edits so the demo text is hand-written, not generated.
  for (let i = 0; i < DEMO.chapters.length; i++) {
    const res = await request.patch(`${BASE}/api/ebooks/${id}/chapters/${i}`, { data: { content: DEMO.chapters[i].content } });
    if (!res.ok()) throw new Error(await res.text());
  }
  const cookies = await desktop.cookies();
  const page = await desktop.newPage();
  const shot = async (name: string, url: string, prep?: () => Promise<void>, full = false) => {
    await page.goto(BASE + url);
    await page.waitForLoadState("networkidle");
    if (prep) await prep();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: full });
  };

  // Marketing pages, logged out.
  const anon = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const ap = await anon.newPage();
  for (const [name, url] of [["home-desktop", "/"], ["pricing-desktop", "/pricing"], ["kdp-desktop", "/for/amazon-kdp"], ["title-tool-desktop", "/tools/ebook-title-generator"]] as const) {
    await ap.goto(BASE + url);
    await ap.waitForLoadState("networkidle");
    await ap.screenshot({ path: path.join(SHOTS, `${name}.png`) });
  }
  const mobileAnon = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const mp = await mobileAnon.newPage();
  await mp.goto(BASE + "/");
  await mp.waitForLoadState("networkidle");
  await mp.screenshot({ path: path.join(SHOTS, "home-mobile.png") });

  // The app, logged in.
  await shot("dashboard-desktop", "/app");
  await shot("new-desktop", "/app/new?idea=" + encodeURIComponent(DEMO.idea));
  await shot("editor-outline-desktop", `/app/ebooks/${id}`, async () => {
    await page.getByRole("tab", { name: /Outline/ }).click();
  });
  await shot("editor-write-desktop", `/app/ebooks/${id}`, async () => {
    await page.getByRole("tab", { name: /Write/ }).click();
    await page.evaluate(() => window.scrollTo(0, 260));
  });
  await shot("editor-design-desktop", `/app/ebooks/${id}`, async () => {
    await page.getByRole("tab", { name: /Design/ }).click();
  });

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await mobile.addCookies(cookies);
  const mpage = await mobile.newPage();
  for (const [name, tab, scroll] of [["editor-write-mobile", /Write/, 330], ["editor-outline-mobile", /Outline/, 0], ["editor-design-mobile", /Design/, 0]] as const) {
    await mpage.goto(`${BASE}/app/ebooks/${id}`);
    await mpage.waitForLoadState("networkidle");
    await mpage.getByRole("tab", { name: tab }).click();
    await mpage.evaluate((y) => window.scrollTo(0, y), scroll);
    await mpage.waitForTimeout(300);
    await mpage.screenshot({ path: path.join(SHOTS, `${name}.png`) });
  }

  // The PDF itself, as images.
  const pdf = await request.get(`${BASE}/api/ebooks/${id}/pdf`);
  const pdfPath = path.join(OUT, "demo-ebook.pdf");
  fs.writeFileSync(pdfPath, await pdf.body());
  execFileSync("pdftoppm", ["-r", "110", "-png", pdfPath, path.join(SHOTS, "pdf-page")]);
  const pdfPages = fs.readdirSync(SHOTS).filter((f) => f.startsWith("pdf-page")).sort();

  // Composite marketing images.
  const img = (f: string) => `data:image/png;base64,${fs.readFileSync(path.join(SHOTS, f)).toString("base64")}`;
  const assets = {
    cover: img(pdfPages[0]),
    contents: img(pdfPages[1]),
    chapter: img(pdfPages[2]),
    checklistPage: img(pdfPages[5] ?? pdfPages[2]),
    cta: img(pdfPages[pdfPages.length - 1]),
    editorWrite: img("editor-write-desktop.png"),
    editorOutline: img("editor-outline-desktop.png"),
    editorDesign: img("editor-design-desktop.png"),
    mobileWrite: img("editor-write-mobile.png"),
    mobileHome: img("home-mobile.png"),
    homeDesktop: img("home-desktop.png"),
    titleTool: img("title-tool-desktop.png"),
    fontDir: `file://${path.join(ROOT, "node_modules")}`,
  };
  const tplDir = path.join(ROOT, ".assets-tmp");
  fs.mkdirSync(tplDir, { recursive: true });
  const art = await browser.newContext({ deviceScaleFactor: 1 });
  const apage = await art.newPage();
  for (const t of templates(assets)) {
    const file = path.join(tplDir, `${t.name}.html`);
    fs.writeFileSync(file, t.html);
    await apage.setViewportSize({ width: t.width, height: t.height });
    await apage.goto(`file://${file}`);
    await apage.waitForTimeout(400);
    const dest = path.join(t.public ? PUB : OUT, `${t.name}.png`);
    await apage.screenshot({ path: dest, omitBackground: !!t.transparent });
    if (t.public && t.alsoMarketing) fs.copyFileSync(dest, path.join(OUT, `${t.name}.png`));
    console.log("wrote", path.relative(ROOT, dest));
  }
  fs.rmSync(tplDir, { recursive: true, force: true });
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
