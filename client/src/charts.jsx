/* oxlint-disable react/only-export-components */
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export const card = "rounded-xl border border-slate-200 p-4 dark:border-slate-800";

export const date = (d) =>
  new Date(d).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
  });

export const dateTime = (d) =>
  new Date(d).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

export function Spark({ values }) {
  if (values.length < 2) return <div className="h-8" />;

  return (
    <div className="h-8">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={values.map((v, i) => ({ i, v }))}>
          <Line
            type="monotone"
            dataKey="v"
            stroke="#6366f1"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ScoreChart({ data }) {
  if (data.length === 0)
    return <p className="text-slate-500">No scores yet.</p>;

  const rows = data.map((d) => ({ ...d, day: date(d.at) }));

  return (
    <div className="h-64" role="img" aria-label="Score over time">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={rows} margin={{ left: -20, right: 10, top: 5 }}>
          <XAxis dataKey="day" tick={{ fontSize: 12 }} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
          <Tooltip
            formatter={(v) => [`${v}/100`, "Score"]}
            labelFormatter={(_, p) => p[0]?.payload.label ?? ""}
          />
          <Line
            type="monotone"
            dataKey="score"
            stroke="#6366f1"
            strokeWidth={2}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function Bars({ items, empty }) {
  if (items.length === 0)
    return <p className="text-slate-500">{empty}</p>;

  const max = Math.max(...items.map((i) => i.count));

  return (
    <ul className="space-y-2">
      {items.map((i) => (
        <li key={i.label}>
          <div className="flex justify-between text-sm">
            <span>{i.label}</span>
            <span className="text-slate-500">{i.count}</span>
          </div>

          <div className="h-2 rounded bg-slate-200 dark:bg-slate-800">
            <div
              className="h-2 rounded bg-indigo-500"
              style={{ width: `${(i.count / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
