import { Analysis } from "../models/Analysis.js";
import { Resume, Version } from "../models/Resume.js";

type Rec = Record<string, any>;
type Row = {
  id: string; versionId: string; at: Date; score: number; targetRole: string; resumeId: string; title: string; version: number;
  issues: { title: string }[]; keywords: { present: string[]; missing: string[] };
};
export type Data = {
  resumes: { id: string; title: string; createdAt: Date; updatedAt: Date }[];
  versions: { id: string; resumeId: string; title: string; number: number; source: string; at: Date }[];
  rows: Row[];
};

export async function loadData(userId: string): Promise<Data> {
  const [resumes, versions, analyses] = (await Promise.all([
    Resume.find({ userId }).sort({ createdAt: 1 }).limit(500).lean(),
    Version.find({ userId }).select("resumeId number source createdAt").sort({ createdAt: 1 }).limit(2000).lean(),
    Analysis.find({ userId }).select("versionId targetRole score createdAt result.issues result.keywords").sort({ createdAt: 1 }).limit(2000).lean(),
  ])) as unknown as [Rec[], Rec[], Rec[]];

  const title = new Map(resumes.map((r) => [String(r._id), r.title as string]));
  const vs = versions.map((v) => ({
    id: String(v._id), resumeId: String(v.resumeId), title: title.get(String(v.resumeId)) ?? "Resume",
    number: v.number as number, source: v.source as string, at: v.createdAt as Date,
  }));
  const vById = new Map(vs.map((v) => [v.id, v]));
  const rows = analyses.flatMap((a): Row[] => {
    const v = vById.get(String(a.versionId));
    if (!v) return [];
    return [{
      id: String(a._id), versionId: v.id, at: a.createdAt, score: a.score, targetRole: a.targetRole,
      resumeId: v.resumeId, title: v.title, version: v.number,
      issues: a.result?.issues ?? [], keywords: a.result?.keywords ?? { present: [], missing: [] },
    }];
  });
  return {
    resumes: resumes.map((r) => ({ id: String(r._id), title: r.title, createdAt: r.createdAt, updatedAt: r.updatedAt })),
    versions: vs,
    rows,
  };
}

const avg = (a: number[]) => (a.length ? Math.round((a.reduce((x, y) => x + y, 0) / a.length) * 10) / 10 : null);
const running = (vals: number[], f: (sofar: number[]) => number) => vals.map((_, i) => f(vals.slice(0, i + 1)));
const tail = <T,>(a: T[], n = 12) => a.slice(-n);
const time = (d: Date) => new Date(d).getTime();

function top(lists: string[][], n: number) {
  const counts = new Map<string, { label: string; count: number }>();
  for (const list of lists)
    for (const item of new Set(list.map((s) => s.trim()).filter(Boolean))) {
      const key = item.toLowerCase();
      const entry = counts.get(key) ?? { label: item, count: 0 };
      entry.count++;
      counts.set(key, entry);
    }
  return [...counts.values()].sort((a, b) => b.count - a.count).slice(0, n);
}

export function history(d: Data) {
  const events = [
    ...d.versions.map((v) => ({
      type: v.source === "upload" ? "upload" : "rewrite", at: v.at, title: v.title, resumeId: v.resumeId,
      detail: v.source === "upload" ? `Uploaded V${v.number}` : `Created V${v.number} from applied rewrites`,
    })),
    ...d.rows.map((r) => ({
      type: "analysis", at: r.at, title: r.title, resumeId: r.resumeId,
      detail: `V${r.version} scored ${r.score}/100 for ${r.targetRole}`,
    })),
  ];
  return events.sort((a, b) => time(b.at) - time(a.at)).slice(0, 200);
}

export function dashboard(d: Data) {
  const scores = d.rows.map((r) => r.score);
  const latest = [...d.resumes].sort((a, b) => time(b.updatedAt) - time(a.updatedAt))[0];
  const scoreOfVersion = (id: string) => [...d.rows].reverse().find((r) => r.versionId === id)?.score ?? null;
  return {
    totals: { resumes: d.resumes.length, versions: d.versions.length, analyses: d.rows.length },
    kpis: [
      { key: "resumes", label: "Resumes", value: d.resumes.length, spark: tail(d.resumes.map((_, i) => i + 1)) },
      { key: "versions", label: "Versions", value: d.versions.length, spark: tail(d.versions.map((_, i) => i + 1)) },
      { key: "avg", label: "Average score", value: avg(scores), spark: tail(running(scores, (s) => avg(s) ?? 0)) },
      { key: "best", label: "Best score", value: scores.length ? Math.max(...scores) : null, spark: tail(running(scores, (s) => Math.max(...s))) },
    ],
    latest: latest && {
      id: latest.id, title: latest.title, updatedAt: latest.updatedAt,
      versions: d.versions.filter((v) => v.resumeId === latest.id).length,
      score: [...d.rows].reverse().find((r) => r.resumeId === latest.id)?.score ?? null,
    },
    evolution: d.rows.map((r) => ({ at: r.at, score: r.score, label: `${r.title} V${r.version}` })),
    stack: latest
      ? d.versions.filter((v) => v.resumeId === latest.id).map((v) => ({ number: v.number, source: v.source, at: v.at, score: scoreOfVersion(v.id) }))
      : [],
    activity: history(d).slice(0, 8),
  };
}

export function insights(d: Data) {
  const scores = d.rows.map((r) => r.score);
  const perResume = d.resumes.map((r) => {
    const own = d.rows.filter((x) => x.resumeId === r.id);
    const first = own[0]?.score ?? null;
    const latest = own.at(-1)?.score ?? null;
    return {
      id: r.id, title: r.title, versions: d.versions.filter((v) => v.resumeId === r.id).length, analyses: own.length,
      first, latest, best: own.length ? Math.max(...own.map((x) => x.score)) : null,
      change: first !== null && latest !== null ? latest - first : null,
    };
  });
  return {
    average: avg(scores),
    best: scores.length ? Math.max(...scores) : null,
    change: scores.length >= 2 ? scores.at(-1)! - scores[0]! : null,
    trend: d.rows.map((r) => ({ at: r.at, score: r.score, label: `${r.title} V${r.version}` })),
    topIssues: top(d.rows.map((r) => r.issues.map((i) => i.title)), 8),
    topMissing: top(d.rows.map((r) => r.keywords.missing), 10),
    topPresent: top(d.rows.map((r) => r.keywords.present), 10),
    perResume,
  };
}

export function versionList(d: Data, filter: { resumeId?: string; source?: string }) {
  const score = new Map<string, number>();
  for (const r of d.rows) score.set(r.versionId, r.score);
  return d.versions
    .filter((v) => (!filter.resumeId || v.resumeId === filter.resumeId) && (!filter.source || v.source === filter.source))
    .map((v) => ({ ...v, score: score.get(v.id) ?? null }))
    .sort((a, b) => time(b.at) - time(a.at));
}
