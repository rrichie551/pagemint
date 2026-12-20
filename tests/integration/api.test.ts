import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Client, startServer, type TestServer } from "./server";

let server: TestServer;
const PORT = 3150 + Math.floor(Math.random() * 40);

beforeAll(async () => {
  server = await startServer(PORT);
}, 60_000);
afterAll(() => server?.stop());

async function signedUp(email: string) {
  const c = new Client(server.base);
  const r = await c.post("/api/auth/signup", { email, password: "password123", name: "Test User" });
  expect(r.status).toBe(201);
  return c;
}

describe("auth", () => {
  it("validates sign-up input with readable messages", async () => {
    const c = new Client(server.base);
    const bad = await c.post("/api/auth/signup", { email: "nope", password: "password123" });
    expect(bad.status).toBe(400);
    expect(bad.data.error).toMatch(/valid email/);
    const short = await c.post("/api/auth/signup", { email: "x@y.co", password: "short" });
    expect(short.data.error).toMatch(/8 characters/);
  });
  it("signs up, logs out, logs back in, and blocks wrong passwords and duplicates", async () => {
    const c = await signedUp("auth@flow.dev");
    expect((await c.get("/api/me")).data.credits).toBe(6);
    expect((await new Client(server.base).post("/api/auth/signup", { email: "AUTH@flow.dev", password: "password123" })).status).toBe(409);
    await c.post("/api/auth/logout");
    expect((await c.get("/api/me")).status).toBe(401);
    expect((await c.post("/api/auth/login", { email: "auth@flow.dev", password: "wrongpassword" })).status).toBe(401);
    expect((await c.post("/api/auth/login", { email: "Auth@Flow.dev", password: "password123" })).status).toBe(200);
    expect((await c.get("/api/me")).data.email).toBe("auth@flow.dev");
  });
  it("resets a password with a one-time link", async () => {
    const c = await signedUp("reset@flow.dev");
    await c.post("/api/auth/logout");
    expect((await c.post("/api/auth/forgot", { email: "reset@flow.dev" })).status).toBe(200);
    expect((await c.post("/api/auth/forgot", { email: "nobody@flow.dev" })).status).toBe(200); // no account enumeration
    const token = server.logs().match(/reset-password\?token=([A-Za-z0-9_-]+)/)?.[1];
    expect(token).toBeTruthy();
    expect((await c.post("/api/auth/reset", { token, password: "brand-new-pass" })).status).toBe(200);
    expect((await c.post("/api/auth/reset", { token, password: "again-new-pass" })).status).toBe(400); // single use
    await c.post("/api/auth/logout");
    expect((await c.post("/api/auth/login", { email: "reset@flow.dev", password: "brand-new-pass" })).status).toBe(200);
  });
  it("protects the app and the API", async () => {
    const anon = new Client(server.base);
    expect((await anon.get("/api/ebooks")).status).toBe(401);
    const page = await anon.get("/app/new");
    expect(page.status).toBe(307);
    expect(page.headers.get("location")).toContain("/login?next=%2Fapp%2Fnew");
  });
  it("blocks cross-site form posts", async () => {
    const c = await signedUp("csrf@flow.dev");
    const r = await c.post("/api/ebooks", { idea: "a guide to something useful" }, { origin: "https://evil.example" });
    expect(r.status).toBe(403);
  });
});

describe("ebook lifecycle", () => {
  it("plans, writes, edits, exports and deletes an ebook, spending credits correctly", async () => {
    const c = await signedUp("flow@flow.dev");
    const created = await c.post("/api/ebooks", { idea: "a beginner's guide to container gardening on a balcony", kind: "guide", chapterCount: 4, audience: "renters", pageSize: "kdp6x9" });
    expect(created.status).toBe(201);
    const id = created.data.ebook.id;
    expect(created.data.ebook.outline).toHaveLength(4);
    expect(created.data.ebook.userId).toBeUndefined();

    const got = await c.get(`/api/ebooks/${id}`);
    expect(got.data.chapters).toHaveLength(4);
    expect(got.data.chapters.every((ch: { status: string }) => ch.status === "pending")).toBe(true);

    // Edit the outline: rename, reorder, drop one.
    const outline = got.data.ebook.outline;
    const edited = [{ ...outline[1], title: "Picking Your Pots" }, outline[0], outline[2]];
    const patched = await c.patch(`/api/ebooks/${id}`, { title: "Balcony Gardens", outline: edited });
    expect(patched.status).toBe(200);
    expect(patched.data.chapters.map((ch: { title: string }) => ch.title)).toEqual(["Picking Your Pots", outline[0].title, outline[2].title]);

    for (let i = 0; i < 3; i++) {
      const w = await c.post(`/api/ebooks/${id}/chapters/${i}`);
      expect(w.status).toBe(200);
      expect(w.data.chapter.content.length).toBeGreaterThan(200);
      expect(w.data.credits).toBe(5 - i);
    }
    expect((await c.get(`/api/ebooks/${id}`)).data.ebook.status).toBe("ready");

    // Replanning is refused once chapters are written, so nobody loses paid work.
    expect((await c.post(`/api/ebooks/${id}/outline`)).status).toBe(409);

    // Your own edits are free.
    const own = await c.patch(`/api/ebooks/${id}/chapters/1`, { content: "## My section\n\nMy own words." });
    expect(own.status).toBe(200);
    expect((await c.get("/api/me")).data.credits).toBe(3);

    // Free plan: locked themes refused, free themes fine, bad links refused.
    expect((await c.patch(`/api/ebooks/${id}`, { theme: "plum" })).status).toBe(403);
    expect((await c.patch(`/api/ebooks/${id}`, { theme: "ocean", ctaTitle: "Get the planting calendar", ctaUrl: "https://example.com/cal" })).status).toBe(200);
    expect((await c.patch(`/api/ebooks/${id}`, { ctaUrl: "javascript:alert(1)" })).status).toBe(400);

    const pdf = await c.get(`/api/ebooks/${id}/pdf`);
    expect(pdf.status).toBe(200);
    expect(pdf.headers.get("content-type")).toBe("application/pdf");
    expect(pdf.headers.get("content-disposition")).toContain('attachment; filename="balcony-gardens.pdf"');
    expect(Buffer.from(pdf.data).subarray(0, 5).toString()).toBe("%PDF-");

    const md = await c.get(`/api/ebooks/${id}/markdown`);
    expect(Buffer.from(md.data).toString()).toContain("# Balcony Gardens");

    // Other people can't see it.
    const other = await signedUp("other@flow.dev");
    expect((await other.get(`/api/ebooks/${id}`)).status).toBe(404);
    expect((await other.get(`/api/ebooks/${id}/pdf`)).status).toBe(404);
    expect((await other.del(`/api/ebooks/${id}`)).status).toBe(404);

    expect((await c.get("/api/ebooks")).data.ebooks[0]).toMatchObject({ id, done: 3, total: 3 });
    expect((await c.del(`/api/ebooks/${id}`)).status).toBe(200);
    expect((await c.get(`/api/ebooks/${id}`)).status).toBe(404);
  });

  it("stops at zero credits with a 402 and doesn't charge for nothing", async () => {
    const c = await signedUp("broke@flow.dev");
    const id = (await c.post("/api/ebooks", { idea: "a long ebook about everything to do with budgeting", chapterCount: 5 })).data.ebook.id;
    const id2 = (await c.post("/api/ebooks", { idea: "a second ebook about saving money as a student", chapterCount: 3 })).data.ebook.id;
    for (let i = 0; i < 5; i++) expect((await c.post(`/api/ebooks/${id}/chapters/${i}`)).status).toBe(200);
    expect((await c.post(`/api/ebooks/${id2}/chapters/0`)).status).toBe(200);
    const out = await c.post(`/api/ebooks/${id2}/chapters/1`);
    expect(out.status).toBe(402);
    expect(out.data.code).toBe("out_of_credits");
    expect((await c.get("/api/me")).data.credits).toBe(0);
    // The PDF still downloads; downloads are free.
    expect((await c.get(`/api/ebooks/${id}/pdf`)).status).toBe(200);
  });

  it("enforces plan limits and validates input", async () => {
    const c = await signedUp("limits@flow.dev");
    expect((await c.post("/api/ebooks", { idea: "a twelve chapter book about knitting socks", chapterCount: 12 })).status).toBe(403);
    expect((await c.post("/api/ebooks", { idea: "short" })).data.error).toMatch(/10\+ characters/);
    expect((await c.post("/api/ebooks", { idea: "a valid idea about something", kind: "novel" })).status).toBe(400);
    expect((await c.get("/api/ebooks/not-a-uuid")).status).toBe(404);
    expect((await c.post("/api/ebooks/00000000-0000-0000-0000-000000000000/chapters/0")).status).toBe(404);
  });
});

describe("billing and tools", () => {
  it("explains clearly when payments aren't configured", async () => {
    const c = await signedUp("billing@flow.dev");
    const r = await c.post("/api/billing/checkout", { item: "starter_monthly" });
    expect(r.status).toBe(503);
    expect(r.data.error).toMatch(/Payments aren't switched on/);
    expect((await c.post("/api/billing/checkout", { item: "free_money" })).status).toBe(400);
    expect((await c.post("/api/billing/portal")).status).toBe(400);
  });
  it("rejects unsigned webhooks", async () => {
    const r = await new Client(server.base).post("/api/stripe/webhook", { type: "checkout.session.completed" });
    expect(r.status).toBe(400);
  });
  it("shows an outline to visitors before they sign up", async () => {
    const r = await new Client(server.base).post("/api/tools/outline", { idea: "a guide to starting a podcast on a budget" });
    expect(r.status).toBe(200);
    expect(r.data.outline.chapters).toHaveLength(5);
    expect((await new Client(server.base).post("/api/tools/outline", { idea: "short" })).status).toBe(400);
  });
  it("runs the free title generator without an account", async () => {
    const r = await new Client(server.base).post("/api/tools/titles", { topic: "meal prep", audience: "nurses" });
    expect(r.status).toBe(200);
    expect(r.data.titles).toHaveLength(10);
  });
});

describe("pages, SEO and headers", () => {
  it("serves every public page with a title and security headers", async () => {
    const c = new Client(server.base);
    const pages = ["/", "/pricing", "/tools/ebook-title-generator", "/try", "/affiliates", "/terms", "/privacy", "/login", "/signup", "/forgot-password",
      "/for/lead-magnets", "/for/amazon-kdp", "/for/coaches", "/for/course-creators", "/for/real-estate-agents", "/for/digital-products", "/for/agencies"];
    for (const p of pages) {
      const r = await c.req("GET", p);
      expect(r.status, p).toBe(200);
      const html = Buffer.from(r.data).toString();
      expect(html, p).toMatch(/<title>[^<]{10,}<\/title>/);
      expect(html, p).toContain('name="viewport"');
      expect(r.headers.get("x-frame-options")).toBe("DENY");
    }
    expect((await c.req("GET", "/for/unknown")).status).toBe(404);
  });
  it("publishes a sitemap and robots rules", async () => {
    const c = new Client(server.base);
    const sitemap = Buffer.from((await c.req("GET", "/sitemap.xml")).data).toString();
    expect(sitemap).toContain("/for/amazon-kdp");
    const robots = Buffer.from((await c.req("GET", "/robots.txt")).data).toString();
    expect(robots).toContain("Disallow: /app");
  });
  it("remembers referrals and campaigns in cookies", async () => {
    const r = await fetch(`${server.base}/?ref=abcd1234&utm_source=pinterest&utm_campaign=kdp`, { redirect: "manual" });
    const cookies = r.headers.getSetCookie().join(" ");
    expect(cookies).toContain("pm_ref=abcd1234");
    expect(decodeURIComponent(cookies)).toContain('"utm_source":"pinterest"');
  });
});
