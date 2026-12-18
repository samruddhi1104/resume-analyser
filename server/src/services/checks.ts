import type { z } from "zod";
import type { parsedSchema } from "../schemas/parsed.js";

type Parsed = z.infer<typeof parsedSchema>;
export type Level = "student" | "experienced";
export type Issue = { severity: "high" | "medium" | "low"; title: string; fix: string; quote: string; source: "measured" | "ai" };

const VERBS = new Set(
  ("built developed designed implemented created led managed integrated optimized optimised reduced increased improved " +
    "automated analyzed analysed deployed engineered coordinated conducted solved wrote launched delivered established " +
    "collaborated tested debugged migrated maintained architected streamlined organized organised planned presented " +
    "researched resolved supported trained mentored configured refactored scaled secured monitored documented applied " +
    "executed generated handled initiated owned produced proposed redesigned simplified surveyed validated drove cut " +
    "boosted saved earned won ran set shipped").split(" "),
);

// formatting and impact are measured here so they are the same every time
export function measure(raw: string, parsed: Parsed, level: Level, pages?: number) {
  const bullets = [...parsed.experience.flatMap((e) => e.bullets), ...parsed.projects.flatMap((p) => p.bullets)];
  const withNumbers = bullets.filter((b) => /\d/.test(b)).length;
  const withVerbs = bullets.filter((b) => VERBS.has(b.trim().split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, "") ?? "")).length;
  const words = bullets.map((b) => b.split(/\s+/).length);
  const avgWords = words.length ? words.reduce((a, b) => a + b, 0) / words.length : 0;

  const facts = {
    pages: pages ?? null,
    bullets: bullets.length,
    bulletsWithNumbers: withNumbers,
    bulletsWithActionVerb: withVerbs,
    placeholders: [...new Set((raw.match(/\[[^\]]{1,40}\]/g) ?? []).map((p) => p.replace(/\s+/g, " ")))],
    hasEmail: /[\w.+-]+@[\w-]+\.[\w.-]+/.test(raw),
    hasPhone: /\+?\d[\d\s-]{8,}\d/.test(raw),
    hasLinks: /linkedin\.com|github\.com|https?:\/\//i.test(raw),
    hasSkills: parsed.skills.length > 0,
  };

  let formatting = 25;
  formatting -= Math.min(12, facts.placeholders.length * 4);
  if (!facts.hasEmail) formatting -= 5;
  if (!facts.hasPhone) formatting -= 3;
  if (!facts.hasLinks) formatting -= 2;
  if (!facts.hasSkills) formatting -= 5;
  if (pages && pages > 2) formatting -= 6;
  else if (pages === 2 && level === "student") formatting -= 3;
  if (avgWords > 30) formatting -= 3;

  const impact = bullets.length
    ? Math.round(14 * (withNumbers / bullets.length) + 11 * (withVerbs / bullets.length))
    : 0;

  const issues: Issue[] = [];
  const add = (severity: Issue["severity"], title: string, fix: string, quote = "") =>
    issues.push({ severity, title, fix, quote, source: "measured" });

  if (facts.placeholders.length)
    add("high", "Template placeholders left in the resume", `Replace or remove: ${facts.placeholders.join(", ")}`, facts.placeholders[0]);
  if (!facts.hasEmail) add("high", "No email address found", "Add a professional email address at the top.");
  if (!facts.hasPhone) add("medium", "No phone number found", "Add a phone number at the top.");
  if (bullets.length >= 3 && withNumbers / bullets.length < 0.25)
    add("high", "Few bullets show measurable results", `Only ${withNumbers} of ${bullets.length} bullets contain a number. Add figures where they are true, such as users, size, time or speed.`);
  if (pages && pages >= 2 && level === "student")
    add("medium", `Resume is ${pages} pages long`, "Students and freshers are usually expected to fit on one page.");
  if (!facts.hasLinks) add("low", "No profile or project links", "Add a GitHub or LinkedIn link.");

  return { facts, formatting: Math.max(0, formatting), impact: Math.min(25, impact), issues };
}

const squash = (s: string) => s.toLowerCase().replace(/\s+/g, "");

// an AI claim only counts if its quote really appears in the resume
export const quoteExists = (raw: string, quote: string) => quote.trim().length >= 8 && squash(raw).includes(squash(quote));

const BANNED = /\b(seamless(ly)?|efficient(ly)?|effective(ly)?|robust|cutting-edge|state-of-the-art|innovative|world-class|best-in-class)\b/gi;

// reject rewrites that add numbers, tools or hype that the resume does not contain
export function rewriteIsSafe(original: string, improved: string, resumeText: string) {
  const clean = improved.replace(/\[[^\]]*\]/g, " ");
  if (squash(improved) === squash(original)) return false;
  if (clean.split(/\s+/).length > original.split(/\s+/).length * 2 + 8) return false;

  const orig = original.toLowerCase();
  if ((clean.match(BANNED) ?? []).some((w) => !orig.includes(w.toLowerCase()))) return false;

  const oldNumbers = new Set(original.match(/\d[\d.,%+]*/g) ?? []);
  if ((clean.match(/\d[\d.,%+]*/g) ?? []).some((n) => !oldNumbers.has(n))) return false;

  const known = new Set<string>();
  for (const token of resumeText.toLowerCase().match(/[a-z0-9.+#]+/g) ?? []) {
    known.add(token.replace(/\.+$/, ""));
    token.split(".").forEach((part) => part && known.add(part));
  }
  const words = clean.match(/[A-Za-z0-9.+#]+/g) ?? [];
  return words.every((w, i) => {
    const word = w.replace(/\.+$/, "");
    const technical = /^[A-Z]/.test(word) || /[0-9+#]|\./.test(word);
    return i === 0 || !technical || known.has(word.toLowerCase());
  });
}
