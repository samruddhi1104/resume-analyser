export type Analysis = {
  id: string;
  score: number;
  breakdown: Record<string, number>;
  issues: { severity: string; title: string; fix: string; quote?: string; source?: string }[];
  strengths: { title: string; quote?: string }[];
  facts?: { pages: number | null; bullets: number; bulletsWithNumbers: number; placeholders: string[] };
  rewrites: { ref: string; original: string; improved: string; rationale: string }[];
  keywords: { present: string[]; missing: string[] };
};

const card = "rounded-xl border border-slate-200 p-4 dark:border-slate-800";

export default function Results({ data }: { data: Analysis }) {
  return (
    <div className="space-y-4">
      <div className={card}>
        <p className="text-4xl font-semibold">{data.score}/100</p>
        <p className="mt-2 capitalize">
          {Object.entries(data.breakdown).map(([k, v]) => `${k}: ${v}/25`).join(" · ")}
        </p>
        {data.facts && (
          <p className="mt-1 text-sm text-slate-500">
            Measured from your file: {data.facts.pages ?? "?"} pages · {data.facts.bulletsWithNumbers} of {data.facts.bullets} bullets contain numbers
          </p>
        )}
      </div>
      <div className={card}>
        <h2 className="font-semibold">Issues</h2>
        {data.issues.map((i, n) => (
          <div key={n} className="mt-2">
            <p><b className="uppercase">{i.severity}</b> · {i.title}: {i.fix}</p>
            {i.quote && <p className="text-sm text-slate-500">In your resume: “{i.quote}”</p>}
          </div>
        ))}
      </div>
      <div className={card}>
        <h2 className="font-semibold">Strengths</h2>
        {data.strengths.map((s, n) => (
          <div key={n} className="mt-2">
            <p>{s.title}</p>
            {s.quote && <p className="text-sm text-slate-500">“{s.quote}”</p>}
          </div>
        ))}
      </div>
      <div className={card}>
        <h2 className="font-semibold">Keywords</h2>
        <p className="mt-2">Present: {data.keywords.present.join(", ") || "none"}</p>
        <p className="mt-2">Missing: {data.keywords.missing.join(", ") || "none"}</p>
      </div>
    </div>
  );
}
