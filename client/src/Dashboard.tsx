import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { api } from "./api";
import { Spark, ScoreChart, card, dateTime } from "./charts";

type Data = {
  kpis: { key: string; label: string; value: number | null; spark: number[] }[];
  latest?: { id: string; title: string; versions: number; score: number | null; updatedAt: string };
  evolution: { at: string; score: number; label: string }[];
  stack: { number: number; source: string; score: number | null }[];
  activity: { type: string; at: string; title: string; detail: string; resumeId: string }[];
};

export default function Dashboard() {
  const q = useQuery({ queryKey: ["dashboard"], queryFn: () => api<Data>("/dashboard") });
  if (q.isPending) return <p>Loading…</p>;
  if (q.isError) return <p role="alert" className="text-red-600">Could not load the dashboard.</p>;
  const d = q.data;

  if (!d.latest)
    return (
      <div className={card}>
        <h1 className="text-xl font-semibold">Welcome</h1>
        <p className="mt-2">You have no resumes yet. <Link className="underline" to="/analyse">Analyse your first one</Link>.</p>
      </div>
    );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {d.kpis.map((k) => (
          <div key={k.key} className={card}>
            <p className="text-sm text-slate-500">{k.label}</p>
            <p className="text-2xl font-semibold">{k.value ?? "–"}</p>
            <Spark values={k.spark} />
          </div>
        ))}
      </div>

      <div className={card}>
        <p className="text-sm text-slate-500">Latest resume</p>
        <p className="text-lg font-semibold">{d.latest.title}</p>
        <p>{d.latest.versions} version{d.latest.versions === 1 ? "" : "s"} · latest score {d.latest.score ?? "not analysed"}</p>
        <Link className="mt-1 inline-block underline" to={`/resumes/${d.latest.id}`}>Open</Link>
      </div>

      <div className={card}>
        <h2 className="mb-2 font-semibold">Score over time</h2>
        <ScoreChart data={d.evolution} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className={card}>
          <h2 className="mb-2 font-semibold">Version stack</h2>
          <ul className="space-y-1">
            {[...d.stack].reverse().map((v) => (
              <li key={v.number} className="flex justify-between">
                <span>V{v.number} <span className="text-sm text-slate-500">{v.source === "upload" ? "upload" : "rewrite"}</span></span>
                <span>{v.score ?? "–"}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className={card}>
          <h2 className="mb-2 font-semibold">Recent activity</h2>
          <ul className="space-y-2 text-sm">
            {d.activity.map((e, i) => (
              <li key={i}>
                <Link className="underline" to={`/resumes/${e.resumeId}`}>{e.title}</Link>: {e.detail}
                <span className="block text-slate-500">{dateTime(e.at)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
