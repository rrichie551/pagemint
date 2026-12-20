import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Client, startServer, type TestServer } from "./server";

// Runs the core flow against a real Postgres server, the way production runs.
// Set TEST_POSTGRES_URL to enable, e.g. postgres://pagemint:pw@127.0.0.1:5433/pagemint (the database is wiped first).
const url = process.env.TEST_POSTGRES_URL;

describe.skipIf(!url)("real Postgres", () => {
  let server: TestServer;
  beforeAll(async () => {
    const { Pool } = await import("pg");
    const pool = new Pool({ connectionString: url });
    await pool.query("drop schema if exists public cascade; drop schema if exists drizzle cascade; create schema public;");
    await pool.end();
    server = await startServer(3190 + Math.floor(Math.random() * 9), { DATABASE_URL: url!, DATABASE_SSL: "false" });
  }, 60_000);
  afterAll(() => server?.stop());

  it("migrates, signs up, writes and exports", async () => {
    const c = new Client(server.base);
    expect((await c.post("/api/auth/signup", { email: "pg@flow.dev", password: "password123" })).status).toBe(201);
    const id = (await c.post("/api/ebooks", { idea: "a field guide to birdwatching in city parks", chapterCount: 3 })).data.ebook.id;
    for (let i = 0; i < 3; i++) expect((await c.post(`/api/ebooks/${id}/chapters/${i}`)).status).toBe(200);
    const list = await c.get("/api/ebooks");
    expect(list.data.ebooks[0]).toMatchObject({ done: 3, total: 3, status: "ready" });
    expect((await c.get(`/api/ebooks/${id}/pdf`)).status).toBe(200);
    expect((await c.get("/api/me")).data.credits).toBe(3);
  });
});
