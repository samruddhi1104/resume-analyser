
// One stable text layout for every version, so comparisons show only real changes
export function renderResume(p) {
  const b = p.basics;

  const out = [
    b.name,
    [b.email, b.phone, b.location, ...b.links].filter(Boolean).join(" | "),
    b.summary
  ];

  const section = (title, lines) =>
    lines.length && out.push("", title, ...lines);

  section(
    "EXPERIENCE",
    p.experience.flatMap((e) => [
      `${e.role}, ${e.company} (${e.start} - ${e.end})`,
      ...e.bullets.map((x) => `- ${x}`)
    ])
  );

  section(
    "PROJECTS",
    p.projects.flatMap((e) => [
      `${e.name} ${e.technologies.join(", ")}`,
      ...e.bullets.map((x) => `- ${x}`)
    ])
  );

  section(
    "EDUCATION",
    p.education.map(
      (e) => `${e.degree}, ${e.institution} (${e.start} - ${e.end})`
    )
  );

  section("SKILLS", p.skills.length ? [p.skills.join(", ")] : []);

  section("CERTIFICATIONS", p.certifications);

  return out.join("\n");
}
