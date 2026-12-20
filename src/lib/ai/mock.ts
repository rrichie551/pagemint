// Offline provider: deterministic, realistic-looking output so the whole app works with no API key
// (local development, tests, demos). Production refuses it unless ALLOW_MOCK_AI=true.
import type { CompletionRequest } from "./provider";

function titleCase(s: string) {
  return s
    .replace(/[^\p{L}\p{N}\s'-]/gu, " ")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 9)
    .map((w, i) => (i > 0 && ["a", "an", "the", "of", "for", "and", "to", "in", "on", "with"].includes(w.toLowerCase()) ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1)))
    .join(" ");
}

const CHAPTER_PATTERNS = [
  ["Why {t} Matters Now", "Sets the stakes and shows the reader what changes when they get this right."],
  ["The Mistakes That Hold Most People Back", "Names the common traps and how to spot them early."],
  ["The Core Framework", "Introduces a simple, repeatable framework the rest of the book builds on."],
  ["Your First Quick Win", "Walks through one small result the reader can get this week."],
  ["Building the Daily Habit", "Turns the framework into a routine that takes minutes a day."],
  ["Tools, Templates and Shortcuts", "Lists the few tools and templates that save the most time."],
  ["Handling Setbacks", "Shows what to do when progress stalls or plans fall apart."],
  ["Scaling What Works", "Explains how to double down on what is already working."],
  ["Real-World Playbook", "Brings everything together in a worked example from start to finish."],
  ["Your 30-Day Plan", "Gives a day-by-day plan for the next month."],
];

export function mockComplete(req: CompletionRequest): string {
  const meta = req.meta ?? {};
  if (req.task === "outline") {
    const idea = String(meta.idea ?? "Your Big Idea");
    const n = Number(meta.chapterCount ?? 5);
    const t = titleCase(idea) || "Your Big Idea";
    const short = t.split(" ").slice(0, 4).join(" ");
    const chapters = Array.from({ length: n }, (_, i) => {
      const [title, summary] = CHAPTER_PATTERNS[i % CHAPTER_PATTERNS.length];
      return {
        title: title.replace("{t}", short) + (i >= CHAPTER_PATTERNS.length ? ` (Part ${Math.floor(i / CHAPTER_PATTERNS.length) + 1})` : ""),
        summary,
        keyPoints: ["What it is and why it works", "A step-by-step example", "One thing to do today"],
      };
    });
    return JSON.stringify({
      title: t.length > 70 ? t.slice(0, 70) : t,
      subtitle: `A practical, step-by-step guide for ${String(meta.audience || "busy people")} who want real results`,
      chapters,
    });
  }
  if (req.task === "titles") {
    const topic = titleCase(String(meta.topic ?? "Your Topic"));
    const formats = ["Guide", "Checklist", "Workbook", "Ebook", "Cheat sheet"];
    const shapes = [
      `The ${topic} Playbook`,
      `${topic}: The 7-Day Starter Plan`,
      `The Ultimate ${topic} Checklist`,
      `${topic} Made Simple`,
      `10 ${topic} Mistakes to Avoid`,
      `The ${topic} Workbook`,
      `${topic} in 15 Minutes a Day`,
      `The No-Fluff Guide to ${topic}`,
      `${topic} for Beginners`,
      `From Zero to ${topic} Pro`,
    ];
    return JSON.stringify({
      titles: shapes.map((title, i) => ({
        title: title.slice(0, 70),
        subtitle: "Simple steps, real examples, and a plan you can start today",
        format: formats[i % formats.length],
      })),
    });
  }
  const chapterTitle = String(meta.chapterTitle ?? "This Chapter");
  const kind = String(meta.kind ?? "ebook");
  const checklist =
    kind === "workbook" || kind === "checklist"
      ? `\n### Exercise: Make it yours\n\nAnswer these before you move on.\n\n- [ ] What is the one result you want from this chapter?\n- [ ] What is stopping you today?\n- [ ] What will you try first, and when?\n`
      : "";
  return `Most people approach **${chapterTitle.toLowerCase()}** the hard way. This chapter shows a simpler path that you can start using today, even if you only have a few minutes.

## Start with the outcome

Before you change anything, write down what "done" looks like. A clear target turns a vague wish into a plan you can check off. Keep it small enough to finish this week.

1. Write the result you want in one sentence.
2. Pick the single next action that moves you toward it.
3. Put that action on your calendar.

## The simple system

The system has three parts:

- **Capture:** keep every idea in one place, so nothing gets lost.
- **Choose:** each morning, pick one priority and ignore the rest.
- **Close:** end the day by noting what worked and what to adjust.

> **Action step:** Spend ten minutes today setting up the one place where you'll capture everything from this book.

## A worked example

Imagine you have 20 minutes a day. Spend 5 minutes choosing, 12 minutes doing and 3 minutes reviewing. After two weeks that's over four hours of focused progress, without changing anything else in your schedule.
${checklist}`;
}
