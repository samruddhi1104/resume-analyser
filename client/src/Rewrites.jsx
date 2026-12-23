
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
    setMessage("");
  }

  function selectAll() {
    if (picked.size === data.rewrites.length) {
      setPicked(new Set());
    } else {
      setPicked(new Set(data.rewrites.map((r) => r.ref)));
    }

    setMessage("");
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

      if (!res.ok) {
        setMessage(result.error ?? "Could not apply changes.");
        return;
      }

      setMessage(`Successfully saved as Version ${result.number}.`);
      setDone(true);
      onApplied();
    } catch {
      setMessage("Cannot reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const allSelected =
    data.rewrites.length > 0 &&
    picked.size === data.rewrites.length;

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#111827]">

      {/* Header */}
      <div className="border-b border-slate-200 p-5 dark:border-slate-800 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-xl text-indigo-500">
              ✦
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                AI bullet rewrites
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Improve your resume bullets with AI-generated suggestions.
              </p>
            </div>
          </div>

          <span className="rounded-full bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-500">
            {data.rewrites.length} suggestions
          </span>
        </div>

        {/* Selection Controls */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            {picked.size} of {data.rewrites.length} selected
          </p>

          <button
            type="button"
            onClick={selectAll}
            disabled={busy || done || data.rewrites.length === 0}
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-50 disabled:opacity-50 dark:border-slate-700 dark:text-indigo-400 dark:hover:bg-indigo-500/10"
          >
            {allSelected ? "Deselect all" : "Select all"}
          </button>
        </div>
      </div>

      {/* Rewrite List */}
      <div className="space-y-4 p-5 sm:p-6">
        {data.rewrites.length === 0 ? (
          <div className="rounded-xl bg-slate-50 p-6 text-center dark:bg-slate-900">
            <p className="text-sm text-slate-500">
              No rewrite suggestions are available for this resume.
            </p>
          </div>
        ) : (
          data.rewrites.map((r, index) => {
            const selected = picked.has(r.ref);

            return (
              <div
                key={r.ref}
                className={`rounded-2xl border p-4 transition-all sm:p-5 ${
                  selected
                    ? "border-indigo-400 bg-indigo-50/40 dark:border-indigo-500/50 dark:bg-indigo-500/5"
                    : "border-slate-200 dark:border-slate-800"
                }`}
              >
                {/* Rewrite Heading */}
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={selected}
                      disabled={busy || done}
                      onChange={() => toggle(r.ref)}
                      aria-label={`Select rewrite ${index + 1}`}
                      className="h-4 w-4 cursor-pointer accent-indigo-600"
                    />

                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Suggestion {index + 1}
                    </h3>
                  </div>

                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    selected
                      ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                      : "bg-slate-100 text-slate-500 dark:bg-slate-800"
                  }`}>
                    {selected ? "Selected" : "Not selected"}
                  </span>
                </div>

                {/* Original Text */}
                <div className="mb-4">
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Original version
                  </p>

                  <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900">
                    <p className="text-sm leading-6 text-slate-500 line-through decoration-slate-400">
                      {r.original}
                    </p>
                  </div>
                </div>

                {/* Improved Text */}
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      AI improved version
                    </p>

                    <span className="text-xs text-slate-400">
                      Editable
                    </span>
                  </div>

                  <textarea
                    className="w-full rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm leading-6 text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 dark:text-slate-200"
                    rows={3}
                    disabled={busy || done}
                    value={textOf(r.ref, r.improved)}
                    onChange={(e) => {
                      setEdits({
                        ...edits,
                        [r.ref]: e.target.value,
                      });
                      setMessage("");
                    }}
                  />

                  {PLACEHOLDER.test(textOf(r.ref, r.improved)) && (
                    <p className="mt-2 text-xs text-amber-500">
                      Replace the placeholder text before applying this suggestion.
                    </p>
                  )}
                </div>

                {/* Explanation */}
                {r.rationale && (
                  <div className="mt-4 flex gap-2 rounded-xl bg-indigo-500/5 p-3">
                    <span className="text-indigo-500">ⓘ</span>

                    <div>
                      <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        Why this improvement?
                      </p>

                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        {r.rationale}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Footer / Apply */}
      <div className="border-t border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900/50 sm:p-6">
        {unfilled && (
          <div className="mb-4 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-sm text-amber-600 dark:text-amber-400">
            Fill in or remove the [X] placeholders in all selected lines before applying.
          </div>
        )}

        {message && (
          <div
            role="status"
            aria-live="polite"
            className={`mb-4 rounded-xl border p-3 text-sm ${
              done
                ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400"
                : "border-red-500/20 bg-red-500/5 text-red-500"
            }`}
          >
            {done ? "✓ " : "ⓘ "}
            {message}
          </div>
        )}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {done ? "Changes saved" : "Ready to improve your resume?"}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              {done
                ? "Your updated resume has been saved as a new version."
                : "Selected suggestions will be saved as a new resume version."}
            </p>
          </div>

          <button
            type="button"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
            disabled={
              busy ||
              done ||
              unfilled ||
              chosen.length === 0
            }
            onClick={apply}
          >
            {busy ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Applying changes...
              </>
            ) : done ? (
              "✓ Version saved"
            ) : (
              `Apply ${chosen.length} selected changes`
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
