import { HttpError } from "../http";
import { mockComplete } from "./mock";

export type CompletionRequest = {
  system: string;
  prompt: string;
  json?: boolean;
  maxTokens?: number;
  /** Lets the mock provider know what shape to return. */
  task: "outline" | "chapter" | "titles";
  /** Structured inputs, used only by the offline mock provider. */
  meta?: Record<string, unknown>;
};

export type Provider = { name: string; complete(req: CompletionRequest): Promise<string> };

const TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS ?? 120_000);

async function postJson(url: string, headers: Record<string, string>, body: unknown) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    const text = await res.text();
    if (!res.ok) {
      console.error("[pagemint] AI provider error", res.status, text.slice(0, 500));
      if (res.status === 429) throw new HttpError(503, "The AI is busy right now. Please try again in a minute.", "ai_busy");
      throw new HttpError(502, "The AI service returned an error. Please try again.", "ai_error");
    }
    return JSON.parse(text);
  } catch (err) {
    if (err instanceof HttpError) throw err;
    if ((err as Error).name === "AbortError") throw new HttpError(504, "The AI took too long to answer. Please try again.", "ai_timeout");
    throw new HttpError(502, "Couldn't reach the AI service. Please try again.", "ai_unreachable");
  } finally {
    clearTimeout(timer);
  }
}

const gemini = (apiKey: string): Provider => ({
  name: "gemini",
  async complete(req) {
    const model = process.env.GEMINI_MODEL ?? "gemini-flash-latest";
    const data = await postJson(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      { "x-goog-api-key": apiKey },
      {
        systemInstruction: { parts: [{ text: req.system }] },
        contents: [{ role: "user", parts: [{ text: req.prompt }] }],
        generationConfig: {
          maxOutputTokens: req.maxTokens ?? 4096,
          temperature: 0.8,
          ...(req.json ? { responseMimeType: "application/json" } : {}),
        },
      },
    );
    const text: string | undefined = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("");
    if (!text) throw new HttpError(502, "The AI returned an empty answer. Please try again.", "ai_empty");
    return text;
  },
});

const openai = (apiKey: string): Provider => ({
  name: "openai",
  async complete(req) {
    const model = process.env.OPENAI_MODEL ?? "gpt-5-mini";
    const data = await postJson(
      "https://api.openai.com/v1/chat/completions",
      { Authorization: `Bearer ${apiKey}` },
      {
        model,
        messages: [
          { role: "system", content: req.system },
          { role: "user", content: req.prompt },
        ],
        max_completion_tokens: (req.maxTokens ?? 4096) * 3, // reasoning models spend tokens thinking first
        ...(req.json ? { response_format: { type: "json_object" } } : {}),
      },
    );
    const text: string | undefined = data?.choices?.[0]?.message?.content;
    if (!text) throw new HttpError(502, "The AI returned an empty answer. Please try again.", "ai_empty");
    return text;
  },
});

const mock: Provider = { name: "mock", complete: async (req) => mockComplete(req) };

export function getProvider(): Provider {
  const choice = process.env.AI_PROVIDER;
  const geminiKey = process.env.GEMINI_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;
  if (choice === "mock") return mock;
  if (choice === "gemini" || (!choice && geminiKey)) {
    if (!geminiKey) throw new HttpError(500, "GEMINI_API_KEY is not set.", "ai_not_configured");
    return gemini(geminiKey);
  }
  if (choice === "openai" || (!choice && openaiKey)) {
    if (!openaiKey) throw new HttpError(500, "OPENAI_API_KEY is not set.", "ai_not_configured");
    return openai(openaiKey);
  }
  if (process.env.NODE_ENV !== "production" || process.env.ALLOW_MOCK_AI === "true") return mock;
  throw new HttpError(500, "No AI provider is configured. Set GEMINI_API_KEY or OPENAI_API_KEY.", "ai_not_configured");
}

/** Pulls the first JSON object out of a model reply, tolerating code fences and chatter. */
export function extractJson<T = unknown>(text: string): T {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = fenced ? fenced[1] : text;
  const start = body.indexOf("{");
  const end = body.lastIndexOf("}");
  if (start === -1 || end <= start) throw new HttpError(502, "The AI answer wasn't in the expected format. Please try again.", "ai_bad_format");
  try {
    return JSON.parse(body.slice(start, end + 1)) as T;
  } catch {
    throw new HttpError(502, "The AI answer wasn't in the expected format. Please try again.", "ai_bad_format");
  }
}
