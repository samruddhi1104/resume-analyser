
import { describe, expect, it } from "vitest";
import { measure, quoteExists, rewriteIsSafe } from "./checks.js";

const resume = `Sanika Gawade
Email: sanika@example.com | Contact: 9137108372
GitHub: https://github.com/samruddhi1104
Developed an Admin Dashboard to manage hotel rooms, using React.js and Node.js.
Practiced Arrays, Strings, and [Other
DSA Topics]. Education [SY/TY] B.Sc.`;

// The shape the AI returns after parsing, trimmed to what measure() reads
const parsed = {
  basics: { name: "", email: "", phone: "", location: "", summary: "", links: [] },
  experience: [],
  education: [],
  skills: ["Java"],
  projects: [
    {
      name: "Nivaas",
      technologies: [],
      bullets: [
        "Developed an Admin Dashboard to manage hotel rooms, using React.js and Node.js.",
        "Solved 50+ problems on LeetCode using Java.",
        "Implemented login and registration.",
        "Designed responsive dashboards."
      ]
    }
  ],
  certifications: []
};

describe("quoteExists", () => {
  it("accepts a real quote, even with different case and line breaks", () => {
    expect(
      quoteExists(resume, "practiced arrays, strings, and [other dsa topics]")
    ).toBe(true);
  });

  it("rejects a quote that is not in the resume", () => {
    expect(
      quoteExists(resume, "Led a team of ten engineers at Google")
    ).toBe(false);
  });

  it("rejects very short quotes", () => {
    expect(quoteExists(resume, "React")).toBe(false);
  });
});

describe("rewriteIsSafe", () => {
  const original =
    "Developed an Admin Dashboard to manage hotel rooms, using React.js and Node.js.";

  it("accepts a faithful rewrite", () => {
    expect(
      rewriteIsSafe(
        original,
        "Built an Admin Dashboard for managing hotel rooms with React.js and Node.js.",
        resume
      )
    ).toBe(true);
  });

  it("accepts a rewrite with a placeholder for a missing number", () => {
    expect(
      rewriteIsSafe(
        original,
        "Developed an Admin Dashboard to manage hotel rooms, saving [X%] of admin time.",
        resume
      )
    ).toBe(true);
  });

  it("rejects hype words", () => {
    expect(
      rewriteIsSafe(
        original,
        "Developed an Admin Dashboard so staff can efficiently manage rooms.",
        resume
      )
    ).toBe(false);
  });

  it("rejects an invented number", () => {
    expect(
      rewriteIsSafe(
        original,
        "Developed an Admin Dashboard managing 500 hotel rooms.",
        resume
      )
    ).toBe(false);
  });

  it("rejects a tool that is not in the resume", () => {
    expect(
      rewriteIsSafe(
        original,
        "Developed an Admin Dashboard deployed with Docker.",
        resume
      )
    ).toBe(false);
  });

  it("rejects a rewrite that changes nothing", () => {
    expect(rewriteIsSafe(original, original, resume)).toBe(false);
  });
});

describe("measure", () => {
  const result = measure(resume, parsed, "student", 1);

  it("finds placeholders, including one split across two lines", () => {
    expect(result.facts.placeholders).toEqual([
      "[Other DSA Topics]",
      "[SY/TY]"
    ]);
  });

  it("counts bullets that contain a number", () => {
    expect(result.facts.bulletsWithNumbers).toBe(1);
  });

  it("subtracts 4 formatting points per placeholder", () => {
    expect(result.formatting).toBe(17);
  });

  it("penalises a 2-page resume for a student but not for an experienced person", () => {
    expect(measure(resume, parsed, "student", 2).formatting).toBe(14);
    expect(measure(resume, parsed, "experienced", 2).formatting).toBe(17);
  });

  it("reports the placeholder as an issue", () => {
    expect(result.issues.map((i) => i.title)).toContain(
      "Template placeholders left in the resume"
    );
  });

  it("flags bullets with no numbers, but only when under 25% have one", () => {
    const flagged = "Few bullets show measurable results";

    expect(result.issues.map((i) => i.title)).not.toContain(flagged);

    const noNumbers = structuredClone(parsed);
    noNumbers.projects[0].bullets[1] =
      "Solved many problems on LeetCode using Java.";

    expect(
      measure(resume, noNumbers, "student", 1).issues.map((i) => i.title)
    ).toContain(flagged);
  });
});
