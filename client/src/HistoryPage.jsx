
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { api } from "./api";
import { dateTime } from "./charts";

const eventStyles = {
  upload: {
    label: "Upload",
    icon: "↑",
    color:
      "bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300",
  },
  rewrite: {
    label: "Rewrite",
    icon: "✎",
    color:
      "bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300",
  },
  analysis: {
    label: "Analysis",
    icon: "↗",
    color:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300",
  },
};

export default function HistoryPage() {
  const q = useQuery({
    queryKey: ["history"],
    queryFn: () => api("/history"),
  });

  const events = q.data?.events ?? [];

  const uploadCount = events.filter((e) => e.type === "upload").length;
  const rewriteCount = events.filter((e) => e.type === "rewrite").length;
  const analysisCount = events.filter((e) => e.type === "analysis").length;

  if (q.isPending) {
    return (
      <div className="space-y-5">
        <div className="h-20 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
        <div className="h-28 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
        <div className="h-28 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
        <div className="h-28 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
      </div>
    );
  }

  if (q.isError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
      >
        <p className="font-semibold">Unable to load activity history</p>
        <p className="mt-1">
          Something went wrong while retrieving your activity. Please try again.
        </p>
        <button
          onClick={() => q.refetch()}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 font-semibold text-white transition hover:bg-red-700"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-500">
          Your workspace
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Activity history
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Keep track of everything you've done with your resumes.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Uploads",
            value: uploadCount,
            icon: "↑",
            color: "text-sky-600 dark:text-sky-400",
            bg: "bg-sky-50 dark:bg-sky-500/10",
          },
          {
            label: "Rewrites",
            value: rewriteCount,
            icon: "✎",
            color: "text-violet-600 dark:text-violet-400",
            bg: "bg-violet-50 dark:bg-violet-500/10",
          },
          {
            label: "Analyses",
            value: analysisCount,
            icon: "↗",
            color: "text-emerald-600 dark:text-emerald-400",
            bg: "bg-emerald-50 dark:bg-emerald-500/10",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {item.label}
              </p>
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl ${item.bg} ${item.color}`}
              >
                {item.icon}
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-100 px-5 py-5 dark:border-slate-800 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Recent activity
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              A timeline of your resume-related actions.
            </p>
          </div>

          <span className="w-fit rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
            {events.length} events
          </span>
        </div>

        {events.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-2xl text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
              ◷
            </div>
            <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">
              No activity yet
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              Your resume uploads, rewrites, and analyses will appear here.
              Upload your first resume to get started.
            </p>
            <Link
              to="/upload"
              className="mt-5 inline-flex rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Upload a resume
            </Link>
          </div>
        ) : (
          <div className="p-5 sm:p-6">
            <div className="space-y-0">
              {events.map((e, i) => {
                const style = eventStyles[e.type] ?? {
                  label: e.type,
                  icon: "•",
                  color:
                    "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
                };

                return (
                  <div key={`${e.resumeId}-${e.at}-${i}`} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg ${style.color}`}
                      >
                        {style.icon}
                      </span>
                      {i !== events.length - 1 && (
                        <div className="my-2 min-h-8 w-px flex-1 bg-slate-200 dark:bg-slate-700" />
                      )}
                    </div>

                    <div className="mb-5 min-w-0 flex-1 rounded-xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-indigo-100 hover:bg-indigo-50/30 dark:border-slate-800 dark:bg-slate-950/40 dark:hover:border-indigo-900 dark:hover:bg-indigo-950/20">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${style.color}`}
                        >
                          {style.label}
                        </span>
                        <span className="text-xs text-slate-400 dark:text-slate-500">
                          {dateTime(e.at)}
                        </span>
                      </div>

                      <Link
                        to={`/resumes/${e.resumeId}`}
                        className="mt-3 inline-block max-w-full truncate font-semibold text-slate-900 transition hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
                      >
                        {e.title}
                        <span className="ml-2 text-indigo-500">→</span>
                      </Link>

                      <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                        {e.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
