
import { useEffect, useState } from "react";
import { diffLines, diffWords } from "diff";

export default function Compare({ resumeId }) {
  const [versions, setVersions] = useState([]);
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(2);
  const [byLine, setByLine] = useState(false);

  useEffect(() => {
    fetch(`/api/resumes/${resumeId}/versions`)
      .then((r) => r.json())
      .then((d) => {
        setVersions(d.versions);
        setFrom(Math.max(1, d.versions.length - 1));
        setTo(d.versions.length);
      })
      .catch(() => setVersions([]));
  }, [resumeId]);

  const a = versions.find((v) => v.number === from);
  const b = versions.find((v) => v.number === to);

  if (!a || !b) return null;

  const [x, y] = [a.text + "\n", b.text + "\n"];
  const parts = byLine ? diffLines(x, y) : diffWords(x, y);

  const picker = (value, set) => (
    <select
      className="rounded border border-slate-300 bg-transparent p-1"
      value={value}
      onChange={(e) => set(Number(e.target.value))}
    >
      {versions.map((v) => (
        <option key={v.number} value={v.number}>
          V{v.number}
        </option>
      ))}
    </select>
  );

  return (
    <div className="rounded-lg border border-slate-300 p-4 dark:border-slate-700">
      <h2 className="mb-2 font-semibold">Compare versions</h2>

      {picker(from, setFrom)} → {picker(to, setTo)}

      <button
        className="ml-3 text-sm underline"
        onClick={() => setByLine(!byLine)}
      >
        Show {byLine ? "word" : "line"} changes
      </button>

      <pre className="mt-3 whitespace-pre-wrap text-sm">
        {parts.map((p, i) => (
          <span
            key={i}
            className={
              p.added
                ? "bg-green-200 text-green-900"
                : p.removed
                  ? "bg-red-200 text-red-900 line-through"
                  : ""
            }
          >
            {p.value}
          </span>
        ))}
      </pre>
    </div>
  );
}
