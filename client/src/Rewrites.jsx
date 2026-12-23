
import { useState } from "react";

const PLACEHOLDER = /\[[XYZN][^\]]*\]/;

export default function Rewrites({ data, resumeId, onApplied }) {
  const [picked, setPicked] = useState(new Set());
  const [edits, setEdits] = useState({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);

  const textOf = (ref, fallback) => edits[ref] ?? fallback;

  const chosen = data.rewrites.filter((r) => picked.has(r.ref));

  const unfilled = chosen.some((r) =>
    PLACEHOLDER.test(textOf(r.ref, r.improved))
  );

  function toggle(ref) {
    const next = new Set(picked);

    if (!next.delete(ref)) next.add(ref);

    setPicked(next);
  }

  async function apply() {
    setBusy(true);
    setMessage("");

    try {
      const res = await fetch(`/api/resumes/${resumeId}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          analysisId: data.id,
          rewrites: chosen.map((r) => ({
            ref: r.ref,
            text: textOf(r.ref, r.improved),
          })),
        }),
      });

      const result = await res.json().catch(() => ({}));

      if (!res.ok) return setMessage(result.error ?? "Could not apply");

      setMessage(`Saved as V${result.number}`);
      setDone(true);
      onApplied();
    } catch {
      setMessage("Cannot reach the server");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-lg border border-slate-300 p-4 dark:border-slate-700">
      <h2 className="font-semibold">Bullet rewrites</h2>

      <p className="text-sm text-slate-500">
        Check every line is true before applying it.
      </p>

      <button
        className="mt-2 text-sm underline"
        onClick={() =>
          setPicked(new Set(data.rewrites.map((r) => r.ref)))
        }
      >
        Select all
      </button>

      {data.rewrites.map((r) => (
        <div key={r.ref} className="mt-3 flex gap-2">
          <input
            type="checkbox"
            checked={picked.has(r.ref)}
            onChange={() => toggle(r.ref)}
            aria-label="Apply this rewrite"
          />

          <div className="flex-1">
            <p className="text-slate-500 line-through">{r.original}</p>

            <textarea
              className="w-full rounded border border-slate-300 bg-transparent p-2 dark:border-slate-700"
              rows={3}
              value={textOf(r.ref, r.improved)}
              onChange={(e) =>
                setEdits({ ...edits, [r.ref]: e.target.value })
              }
            />

            <p className="text-sm text-slate-500">{r.rationale}</p>
          </div>
        </div>
      ))}

      {unfilled && (
        <p className="mt-3 text-amber-600">
          Fill in or remove the [X] placeholders in the selected lines.
        </p>
      )}

      {message && (
        <p role="status" className="mt-3">
          {message}
        </p>
      )}

      <button
        className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-white disabled:opacity-50"
        disabled={busy || done || unfilled || chosen.length === 0}
        onClick={apply}
      >
        Apply selected as new version
      </button>
    </div>
  );
}
