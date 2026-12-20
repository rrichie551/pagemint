import { z } from "zod";
import { assertSameOrigin, clientIp, json, parseBody, route } from "@/lib/http";
import { generateOutline } from "@/lib/ai/generate";
import { rateLimit } from "@/lib/rate-limit";
import { KINDS } from "@/lib/validation";

export const maxDuration = 60;

const schema = z.object({
  idea: z.string().trim().min(10, "Describe your idea in at least a sentence (10+ characters).").max(600),
  kind: z.enum(KINDS).default("lead_magnet"),
});

/** Ungated first step: anyone can see an outline before signing up. */
export const POST = route(async (req) => {
  assertSameOrigin(req);
  rateLimit(`try-outline:${clientIp(req)}`, 5, 60 * 60 * 1000);
  const { idea, kind } = await parseBody(req, schema);
  const outline = await generateOutline({ idea, kind, audience: "", tone: "friendly", language: "English", chapterCount: 5 });
  return json({ outline });
});
