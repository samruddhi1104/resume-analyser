
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { api } from "./api";
import { Bars, ScoreChart, card } from "./charts";

export default function Insights() {
  const q = useQuery({
    queryKey: ["insights"],
    queryFn: () => api("/insights"),
  });

  if (q.isPending) return <p>Loading...</p>;
  if (q.isError)
    return (
      <p role="alert" className="text-red-600">
        Could not load insights.
      </p>
    );

  const d = q.data;

  const stat = (label, value) => (
    <div className={card}>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-2xl font-semibold">{value}</p>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        {stat("Average score", d.average?.toString() ?? "–")}
        {stat("Best score", d.best?.toString() ?? "–")}
        {stat(
          "Change since first",
          d.change === null
            ? "–"
            : `${d.change > 0 ? "+" : ""}${d.change}`
        )}
      </div>

      <div className={card}>
        <h2 className="mb-2 font-semibold">Score trend</h2>
        <ScoreChart data={d.trend} />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className={card}>
          <h2 className="mb-2 font-semibold">Recurring issues</h2>
          <Bars items={d.topIssues} empty="No issues yet." />
        </div>

        <div className={card}>
          <h2 className="mb-2 font-semibold">
            Most often missing keywords
          </h2>
          <Bars items={d.topMissing} empty="None yet." />
        </div>

        <div className={card}>
          <h2 className="mb-2 font-semibold">Keywords you have</h2>
          <Bars items={d.topPresent} empty="None yet." />
        </div>
      </div>

      <div className={`${card} overflow-x-auto`}>
        <h2 className="mb-2 font-semibold">Performance by resume</h2>

        <table className="w-full text-left text-sm">
          <thead className="text-slate-500">
            <tr>
              <th>Resume</th>
              <th>Versions</th>
              <th>First</th>
              <th>Latest</th>
              <th>Best</th>
              <th>Change</th>
            </tr>
          </thead>

          <tbody>
            {d.perResume.map((r) => (
              <tr
                key={r.id}
                className="border-t border-slate-200 dark:border-slate-800"
              >
                <td className="py-1">
                  <Link className="underline" to={`/resumes/${r.id}`}>
                    {r.title}
                  </Link>
                </td>
                <td>{r.versions}</td>
                <td>{r.first ?? "–"}</td>
                <td>{r.latest ?? "–"}</td>
                <td>{r.best ?? "–"}</td>
                <td>
                  {r.change === null
                    ? "–"
                    : `${r.change > 0 ? "+" : ""}${r.change}`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
