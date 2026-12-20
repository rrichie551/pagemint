import path from "node:path";
import fs from "node:fs";
import type { PgDatabase } from "drizzle-orm/pg-core";
import * as schema from "./schema";

// One code path for every environment:
// - DATABASE_URL=postgres://...      -> real Postgres (Supabase, Neon, your own server)
// - DATABASE_URL=pglite://memory     -> in-memory Postgres (tests)
// - DATABASE_URL unset or pglite://<dir> -> embedded Postgres on disk (local dev)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type DB = PgDatabase<any, typeof schema>;

type GlobalWithDb = typeof globalThis & { __pagemintDb?: Promise<DB> };
const g = globalThis as GlobalWithDb;

function migrationsFolder() {
  const candidates = [path.join(process.cwd(), "drizzle"), path.join(__dirname, "../../drizzle")];
  return candidates.find((p) => fs.existsSync(path.join(p, "meta", "_journal.json"))) ?? candidates[0];
}

async function connect(): Promise<DB> {
  const url = process.env.DATABASE_URL ?? "pglite://./.data/pglite";
  if (url.startsWith("postgres://") || url.startsWith("postgresql://")) {
    const { Pool } = await import("pg");
    const { drizzle } = await import("drizzle-orm/node-postgres");
    const { migrate } = await import("drizzle-orm/node-postgres/migrator");
    const pool = new Pool({
      connectionString: url,
      max: Number(process.env.DATABASE_POOL_SIZE ?? 5),
      ssl: process.env.DATABASE_SSL === "false" ? undefined : url.includes("sslmode=require") ? { rejectUnauthorized: false } : undefined,
    });
    const db = drizzle(pool, { schema });
    await migrate(db, { migrationsFolder: migrationsFolder() });
    return db as unknown as DB;
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const target = url.replace(/^pglite:\/\//, "");
  let client;
  if (target === "memory" || target === "") {
    client = new PGlite();
  } else {
    fs.mkdirSync(target, { recursive: true });
    client = new PGlite(target);
  }
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: migrationsFolder() });
  return db as unknown as DB;
}

export function getDb(): Promise<DB> {
  if (!g.__pagemintDb) {
    g.__pagemintDb = connect().catch((err) => {
      g.__pagemintDb = undefined;
      throw err;
    });
  }
  return g.__pagemintDb;
}

export { schema };
