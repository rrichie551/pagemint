import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword, referralCode, sha256 } from "@/lib/password";
import { signSession, verifySession } from "@/lib/session";

describe("passwords", () => {
  it("hashes and verifies", async () => {
    const h = await hashPassword("correct horse battery");
    expect(h.startsWith("scrypt$")).toBe(true);
    expect(await verifyPassword("correct horse battery", h)).toBe(true);
    expect(await verifyPassword("wrong", h)).toBe(false);
  });
  it("salts every hash", async () => {
    expect(await hashPassword("same")).not.toBe(await hashPassword("same"));
  });
  it("rejects malformed stored hashes", async () => {
    expect(await verifyPassword("x", "garbage")).toBe(false);
  });
  it("makes readable referral codes and stable sha256", () => {
    expect(referralCode()).toMatch(/^[a-z0-9]{8}$/);
    expect(sha256("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });
});

describe("sessions", () => {
  it("round-trips a user id", async () => {
    const token = await signSession("user-123");
    expect(await verifySession(token)).toBe("user-123");
  });
  it("rejects tampered or missing tokens", async () => {
    const token = await signSession("user-123");
    const [h, p, s] = token.split(".");
    const forged = Buffer.from(JSON.stringify({ sub: "admin" })).toString("base64url");
    expect(await verifySession(`${h}.${forged}.${s}`)).toBeNull();
    expect(await verifySession(`${h}.${p}.x${s}`)).toBeNull();
    expect(await verifySession(undefined)).toBeNull();
  });
});
