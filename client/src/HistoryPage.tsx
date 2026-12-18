import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { api } from "./api";
import { card, dateTime } from "./charts";

const label: Record<string, string> = { upload: "Upload", rewrite: "Rewrite", analysis: "Analysis" };

export default function HistoryPage() {
  const q = useQuery({
    queryKey: ["history"],
    queryFn: () => api<{ events: { type: string; at: string; title: string; detail: string; resumeId: string }[] }>("/history"),
  });
  if (q.isPending) return <p>Loading…</p>;
  if (q.isError) return <p role="alert" className="text-red-600">Could not load history.</p>;
  if (q.data.events.length === 0) return <p className="text-slate-500">Nothing has happened yet.</p>;

  return (
    <ul className="space-y-2">
      {q.data.events.map((e, i) => (
        <li key={i} className={card}>
          <span className="mr-2 rounded bg-indigo-100 px-2 py-0.5 text-xs text-indigo-800">{label[e.type] ?? e.type}</span>
          <Link className="underline" to={`/resumes/${e.resumeId}`}>{e.title}</Link>: {e.detail}
          <span className="block text-sm text-slate-500">{dateTime(e.at)}</span>
        </li>
      ))}
    </ul>
  );
}
