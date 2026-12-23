
import { useEffect, useState } from "react";
import { diffLines, diffWords } from "diff";

export default function Compare({ resumeId }) {
  const [versions, setVersions] = useState([]);
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(2);
  const [byLine, setByLine] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

    useEffect(() => {
    let active = true;

    fetch(`/api/resumes/${resumeId}/versions`)
      .then((r) => {
        if (!r.ok) throw new Error("Could not load versions");
        return r.json();
      })
      .then((d) => {
        if (!active) return;

        const availableVersions = d.versions ?? [];
        setVersions(availableVersions);
        setFrom(Math.max(1, availableVersions.length - 1));
        setTo(availableVersions.length);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setVersions([]);
        setError(true);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [resumeId]);

  const a = versions.find((v) => v.number === from);
  const b = versions.find((v) => v.number === to);

  const inputClass =
    "rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-indigo-500 dark:focus:ring-indigo-950";

  if (loading) {
    return (
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="h-6 w-48 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
        <div className="h-20 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
        <div className="h-48 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
      >
        Could not load resume versions for comparison. Please try refreshing
        the page.
      </div>
    );
  }

  if (versions.length < 2) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-2xl text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
          ⇄
        </div>
        <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">
          Not enough versions to compare
        </h3>
        <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
          You need at least two resume versions to see what has changed.
          Create another version to unlock comparison.
        </p>
      </div>
    );
  }

  if (!a || !b) return null;

  const [x, y] = [a.text + "\n", b.text + "\n"];
  const parts = byLine ? diffLines(x, y) : diffWords(x, y);

  const addedCount = parts.filter((p) => p.added).length;
  const removedCount = parts.filter((p) => p.removed).length;

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="border-b border-slate-100 p-5 dark:border-slate-800 sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Compare versions
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              See exactly what changed between your resume versions.
            </p>
          </div>

          <span className="w-fit rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
            {versions.length} versions available
          </span>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-end">
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Original version
            </label>
            <select
              className={`w-full ${inputClass}`}
              value={from}
              onChange={(e) => setFrom(Number(e.target.value))}
              aria-label="Original version"
            >
              {versions.map((v) => (
                <option key={v.number} value={v.number}>
                  Version {v.number}
                </option>
              ))}
            </select>
          </div>

          <div className="hidden pb-3 text-xl text-slate-400 md:block">
            →
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Updated version
            </label>
            <select
              className={`w-full ${inputClass}`}
              value={to}
              onChange={(e) => setTo(Number(e.target.value))}
              aria-label="Updated version"
            >
              {versions.map((v) => (
                <option key={v.number} value={v.number}>
                  Version {v.number}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setByLine(false)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                !byLine
                  ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-700 dark:text-indigo-300"
                  : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              Word changes
            </button>

            <button
              type="button"
              onClick={() => setByLine(true)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                byLine
                  ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-700 dark:text-indigo-300"
                  : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              Line changes
            </button>
          </div>

          <div className="flex flex-wrap gap-3 text-xs font-medium">
            <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
              <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />
              Added
            </span>
            <span className="flex items-center gap-1.5 text-rose-700 dark:text-rose-400">
              <span className="h-2.5 w-2.5 rounded-sm bg-rose-400" />
              Removed
            </span>
          </div>
        </div>
      </div>

      {from === to ? (
        <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          Select two different versions to compare their changes.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 border-b border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/40 sm:p-5">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-900/50 dark:bg-emerald-950/20">
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Added changes
              </p>
              <p className="mt-1 text-xl font-bold text-emerald-800 dark:text-emerald-300">
                {addedCount}
              </p>
            </div>

            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 dark:border-rose-900/50 dark:bg-rose-950/20">
              <p className="text-xs font-medium text-rose-700 dark:text-rose-400">
                Removed changes
              </p>
              <p className="mt-1 text-xl font-bold text-rose-800 dark:text-rose-300">
                {removedCount}
              </p>
            </div>
          </div>

          <div className="p-4 sm:p-6">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Change details
              </h3>
              <span className="text-xs text-slate-400">
                V{from} → V{to}
              </span>
            </div>

            <pre className="max-h-[600px] overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-7 text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 sm:p-5 sm:text-sm">
              {parts.map((p, i) => (
                <span
                  key={i}
                  className={
                    p.added
                      ? "rounded bg-emerald-200 px-0.5 text-emerald-950 dark:bg-emerald-900/70 dark:text-emerald-200"
                      : p.removed
                        ? "rounded bg-rose-200 px-0.5 text-rose-950 line-through dark:bg-rose-900/70 dark:text-rose-200"
                        : ""
                  }
                >
                  {p.value}
                </span>
              ))}
            </pre>
          </div>
        </>
      )}
    </section>
  );
}
