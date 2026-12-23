
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { api } from "./api";
import { Bars, ScoreChart } from "./charts";

export default function Insights() {
  const q = useQuery({
    queryKey: ["insights"],
    queryFn: () => api("/insights"),
  });

  if (q.isPending) {
    return (
      <div className="space-y-6">
        <div className="h-20 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900"
            />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
      </div>
    );
  }

  if (q.isError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
      >
        <p className="font-semibold">Could not load insights.</p>
        <p className="mt-1">
          Something went wrong while retrieving your analytics.
        </p>
        <button
          onClick={() => q.refetch()}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700"
        >
          Try again
        </button>
      </div>
    );
  }

  const d = q.data;

  const changeText = (value) =>
    value === null || value === undefined
      ? "—"
      : `${value > 0 ? "+" : ""}${value}`;

  const stats = [
    {
      label: "Average score",
      value: d.average?.toString() ?? "—",
      description: "Across your analysed resumes",
      icon: "◉",
      color: "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400",
    },
    {
      label: "Best score",
      value: d.best?.toString() ?? "—",
      description: "Your highest achieved score",
      icon: "↗",
      color: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
    },
    {
      label: "Change since first",
      value: changeText(d.change),
      description: "Difference from your first score",
      icon: "⌁",
      color: "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
    },
  ];

  const insightCards = [
    {
      title: "Recurring issues",
      subtitle: "Areas that need your attention",
      items: d.topIssues,
      empty: "No recurring issues found yet.",
      icon: "!",
      color: "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400",
    },
    {
      title: "Missing keywords",
      subtitle: "Keywords you could consider adding",
      items: d.topMissing,
      empty: "No missing keywords found.",
      icon: "−",
      color: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
    },
    {
      title: "Keywords you have",
      subtitle: "Skills already appearing in your resumes",
      items: d.topPresent,
      empty: "No keywords found yet.",
      icon: "✓",
      color: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
    },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-500">
            Analytics overview
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Resume insights
          </h1>
          <p className="mt-2 max-w-xl text-sm text-slate-500 dark:text-slate-400">
            Understand your resume performance, track improvements, and
            identify areas to work on.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          <span className="font-semibold text-slate-900 dark:text-white">
            {d.perResume.length}
          </span>{" "}
          resumes tracked
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {item.label}
              </p>
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl ${item.color}`}
              >
                {item.icon}
              </span>
            </div>

            <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {item.value}
            </p>

            <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
              {item.description}
            </p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Score progression
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              See how your resume scores have changed over time.
            </p>
          </div>

          <span className="w-fit rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
            Performance trend
          </span>
        </div>

        {d.trend.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            Your score trend will appear here after analysing a resume.
          </div>
        ) : (
          <div className="min-h-[220px]">
            <ScoreChart data={d.trend} />
          </div>
        )}
      </section>

      <div>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Skills and improvement areas
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            A breakdown of common issues and keyword coverage.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {insightCards.map((item) => (
            <section
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="mb-4 flex items-center gap-3">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg font-bold ${item.color}`}
                >
                  {item.icon}
                </span>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                    {item.subtitle}
                  </p>
                </div>
              </div>

              <Bars items={item.items} empty={item.empty} />
            </section>
          ))}
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-100 p-5 dark:border-slate-800 sm:p-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Performance by resume
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Compare scores across different resume documents.
          </p>
        </div>

        {d.perResume.length === 0 ? (
          <div className="px-6 py-14 text-center text-sm text-slate-500 dark:text-slate-400">
            No resume performance data available yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-950/50 dark:text-slate-400">
                  <th className="px-6 py-4">Resume</th>
                  <th className="px-6 py-4">Versions</th>
                  <th className="px-6 py-4">First</th>
                  <th className="px-6 py-4">Latest</th>
                  <th className="px-6 py-4">Best</th>
                  <th className="px-6 py-4">Change</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {d.perResume.map((r) => (
                  <tr
                    key={r.id}
                    className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-6 py-4">
                      <Link
                        className="font-semibold text-slate-800 transition hover:text-indigo-600 dark:text-slate-200 dark:hover:text-indigo-400"
                        to={`/resumes/${r.id}`}
                      >
                        {r.title}
                      </Link>
                    </td>

                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                      {r.versions}
                    </td>

                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                      {r.first ?? "—"}
                    </td>

                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                      {r.latest ?? "—"}
                    </td>

                    <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">
                      {r.best ?? "—"}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`font-semibold ${
                          r.change > 0
                            ? "text-emerald-600 dark:text-emerald-400"
                            : r.change < 0
                              ? "text-rose-600 dark:text-rose-400"
                              : "text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {changeText(r.change)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
