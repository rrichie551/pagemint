import { spawn, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

export type TestServer = { base: string; logs: () => string; stop: () => void };

/** Starts the production build (`npm run build` first) with an in-memory database and the offline AI. */
export async function startServer(port: number, extraEnv: Record<string, string> = {}): Promise<TestServer> {
  const root = path.resolve(__dirname, "../..");
  if (!fs.existsSync(path.join(root, ".next/standalone/server.js"))) throw new Error("Run `npm run build` before the integration tests.");
  if (!fs.existsSync(path.join(root, ".next/standalone/drizzle"))) {
    require("node:child_process").execFileSync("sh", [path.join(root, "scripts/prepare-standalone.sh")], { cwd: root });
  }
  let out = "";
  const child: ChildProcess = spawn("sh", [path.join(root, "scripts/start-test-server.sh")], {
    env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("STRIPE_"))), PORT: String(port), NODE_ENV: "production", ...extraEnv },
    stdio: ["ignore", "pipe", "pipe"],
  });
  child.stdout?.on("data", (d) => (out += d.toString()));
  child.stderr?.on("data", (d) => (out += d.toString()));
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(`${base}/api/health`)).ok) break;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  return { base, logs: () => out, stop: () => child.kill("SIGTERM") };
}

/** A tiny cookie-keeping client. */
export class Client {
  cookie = "";
  constructor(private base: string) {}
  async req(method: string, url: string, body?: unknown, headers: Record<string, string> = {}) {
    const res = await fetch(this.base + url, {
      method,
      redirect: "manual",
      headers: { ...(body !== undefined ? { "content-type": "application/json" } : {}), ...(this.cookie ? { cookie: this.cookie } : {}), ...headers },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const set = res.headers.getSetCookie?.() ?? [];
    for (const c of set) {
      const [pair] = c.split(";");
      if (pair.startsWith("pm_session=")) this.cookie = pair.endsWith("=") ? "" : pair;
    }
    const type = res.headers.get("content-type") ?? "";
    const data = type.includes("json") ? await res.json() : await res.arrayBuffer();
    return { status: res.status, data: data as any, headers: res.headers };
  }
  get = (u: string) => this.req("GET", u);
  post = (u: string, b?: unknown, h?: Record<string, string>) => this.req("POST", u, b ?? {}, h);
  patch = (u: string, b: unknown) => this.req("PATCH", u, b);
  del = (u: string) => this.req("DELETE", u);
}
