import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { api } from "./api";
import { Spark, ScoreChart, card, dateTime } from "./charts";

const kpiIcons = {
  resumes: "▤",
  versions: "◈",
  average: "↗",
  best: "★",
};

const kpiColors = [
  "text-indigo-400 bg-indigo-500/10",
  "text-violet-400 bg-violet-500/10",
  "text-cyan-400 bg-cyan-500/10",
  "text-emerald-400 bg-emerald-500/10",
];

export default function Dashboard() {
  const q = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => api("/dashboard"),
  });

  if (q.isPending) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-3 h-9 w-9 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
          <p className="text-sm text-slate-500">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (q.isError) {
    return (
      <div className={`${card} border-red-500/20 p-6`}>
        <p role="alert" className="text-sm text-red-500">
          Could not load the dashboard. Please try refreshing the page.
        </p>
      </div>
    );
  }

  const d = q.data;

  if (!d.latest) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/10 text-3xl text-indigo-400">
          ▤
        </div>
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome to your dashboard!
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
          Your resume journey starts here. Upload your resume to get an AI-powered
          analysis and discover ways to improve it.
        </p>
        <Link
          to="/analyse"
          className="mt-6 inline-flex items-center rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500"
        >
          Analyse your first resume →
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-7">

      {/* Page Heading */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-400">
            Overview
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Track your resume performance and improvement journey.
          </p>
        </div>

        <Link
          to="/analyse"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500"
        >
          <span className="text-lg">+</span>
          Analyse resume
        </Link>
      </section>

      {/* Statistics Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {d.kpis.map((k, index) => (
          <div
            key={k.key}
            className={`${card} group relative overflow-hidden p-5 transition duration-200 hover:-translate-y-1 hover:border-indigo-500/40 hover:shadow-lg hover:shadow-indigo-500/5`}
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {k.label}
              </p>

              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg ${
                  kpiColors[index % kpiColors.length]
                }`}
              >
                {kpiIcons[k.key] || "◈"}
              </div>
            </div>

            <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {k.value ?? "–"}
            </p>

            <div className="mt-3">
              <Spark values={k.spark} />
            </div>
          </div>
        ))}
      </section>

      {/* Latest Resume */}
      <section
        className={`${card} relative overflow-hidden border-indigo-500/20 p-5 sm:p-6`}
      >
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-2xl text-indigo-400">
              ▤
            </div>

            <div className="min-w-0">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                  Latest resume
                </span>
                <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-500">
                  SAVED
                </span>
              </div>

              <h2 className="break-words text-lg font-bold text-slate-900 dark:text-white">
                {d.latest.title}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {d.latest.versions} version
                {d.latest.versions === 1 ? "" : "s"} saved
                <span className="mx-2">·</span>
                Latest score:{" "}
                <span className="font-semibold text-indigo-400">
                  {d.latest.score ?? "Not analysed"}
                </span>
              </p>
            </div>
          </div>

          <Link
            to={`/resumes/${d.latest.id}`}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-5 py-3 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-500 hover:text-white dark:text-indigo-300"
          >
            View resume
            <span>→</span>
          </Link>
        </div>
      </section>

      {/* Score Evolution */}
      <section className={`${card} overflow-hidden p-5 sm:p-6`}>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Score over time
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Monitor how your resume score changes with each improvement.
            </p>
          </div>

          <span className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500 dark:border-slate-700 dark:text-slate-400">
            All activity
          </span>
        </div>

        <div className="min-h-[220px] w-full">
          <ScoreChart data={d.evolution} />
        </div>
      </section>

      {/* Version Stack and Recent Activity */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">

        {/* Version Stack */}
        <div className={`${card} p-5 sm:p-6`}>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Version stack
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your saved resume versions.
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-lg text-violet-400">
              ◈
            </div>
          </div>

          <div className="space-y-3">
            {[...d.stack].reverse().map((v) => (
              <div
                key={v.number}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-slate-50/70 px-4 py-3 transition hover:border-indigo-500/30 dark:border-slate-800 dark:bg-slate-900/40"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-xs font-bold text-indigo-500">
                    V{v.number}
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      Version {v.number}
                    </p>
                    <p className="text-xs text-slate-500">
                      {v.source === "upload" ? "Uploaded version" : "AI rewrite"}
                    </p>
                  </div>
                </div>

                <span className="shrink-0 rounded-lg bg-indigo-500/10 px-3 py-1.5 text-sm font-bold text-indigo-500">
                  {v.score ?? "–"}
                </span>
              </div>
            ))}
          </div>

          <Link
            to="/versions"
            className="mt-5 inline-flex text-sm font-semibold text-indigo-500 transition hover:text-indigo-400"
          >
            View all versions →
          </Link>
        </div>

        {/* Recent Activity */}
        <div className={`${card} p-5 sm:p-6`}>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Recent activity
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your latest resume actions.
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 text-lg text-cyan-400">
              ◷
            </div>
          </div>

          <div className="space-y-4">
            {d.activity.map((e, i) => (
              <div key={i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-indigo-500 ring-4 ring-indigo-500/10" />
                  {i !== d.activity.length - 1 && (
                    <div className="mt-2 min-h-5 w-px flex-1 bg-slate-200 dark:bg-slate-800" />
                  )}
                </div>

                <div className="min-w-0 flex-1 pb-1">
                  <Link
                    to={`/resumes/${e.resumeId}`}
                    className="break-words text-sm font-semibold text-slate-800 transition hover:text-indigo-500 dark:text-slate-200"
                  >
                    {e.title}
                  </Link>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {e.detail}
                  </p>

                  <p className="mt-1 text-[11px] text-slate-400">
                    {dateTime(e.at)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <Link
            to="/history"
            className="mt-5 inline-flex text-sm font-semibold text-indigo-500 transition hover:text-indigo-400"
          >
            View history →
          </Link>
        </div>
      </section>
    </div>
  );
}