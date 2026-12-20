import { json, route } from "@/lib/http";
import { requireUser } from "@/lib/auth";
import { PLANS } from "@/lib/plans";

export const GET = route(async () => {
  const u = await requireUser();
  return json({ id: u.id, email: u.email, name: u.name, plan: u.plan, planInfo: PLANS[u.plan], credits: u.credits, referralCode: u.referralCode });
});
