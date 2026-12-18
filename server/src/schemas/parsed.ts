import { z } from "zod";

const text = z.string();
const list = z.array(z.string());

export const parsedSchema = z.object({
  basics: z.object({ name: text, email: text, phone: text, location: text, summary: text, links: list }),
  experience: z.array(z.object({ company: text, role: text, start: text, end: text, bullets: list })),
  education: z.array(z.object({ institution: text, degree: text, start: text, end: text })),
  skills: list,
  projects: z.array(z.object({ name: text, technologies: list, bullets: list })),
  certifications: list,
});
