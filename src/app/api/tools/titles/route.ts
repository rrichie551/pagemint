import { assertSameOrigin, clientIp, json, parseBody, route } from "@/lib/http";
import { titlesSchema } from "@/lib/validation";
import { generateTitles } from "@/lib/ai/generate";
import { rateLimit } from "@/lib/rate-limit";

export const maxDuration = 30;

export const POST = route(async (req) => {
  assertSameOrigin(req);
  rateLimit(`titles:${clientIp(req)}`, 8, 60 * 60 * 1000);
  const { topic, audience } = await parseBody(req, titlesSchema);
  return json({ titles: await generateTitles(topic, audience) });
});
