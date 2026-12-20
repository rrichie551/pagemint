import { lifetimeSeats } from "./plans";

/** Lifetime seats still for sale. Never fails a page render. */
export async function seatsLeftSafe(): Promise<number> {
  if (process.env.NEXT_PHASE === "phase-production-build") return lifetimeSeats();
  try {
    const { lifetimeSeatsLeft } = await import("./stripe");
    return await lifetimeSeatsLeft();
  } catch {
    return lifetimeSeats();
  }
}
