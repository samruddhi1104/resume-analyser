
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router";
import { api } from "./api";
import Results from "./Results";
import Rewrites from "./Rewrites";
import Compare from "./Compare";

const card =
  "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]";

const field =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-900 dark:text-white";

export default function ResumePage() {
  const { id = "" } = useParams();
  const client = useQueryClient();

  const q = useQuery({
    queryKey: ["resume", id],
    queryFn: () => api(`/resumes/${id}/latest`),
  });

  const [role, setRole] = useState("");
  const [level, setLevel] = useState("");

  const run = useMutation({
    mutationFn: (body) => api(`/resumes/${id}/analyse`, body),
    onSuccess: () => client.invalidateQueries(),
  });

  if (q.isPending) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
        <p className="text-sm text-slate-500">
          Loading your resume...
        </p>
      </div>
    );
  }

  if (q.isError) {
    return (
      <div className={`${card} mx-auto mt-10 max-w-xl text-center`}>
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 text-2xl text-red-500">
          !
        </div>

        <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
          Resume not found
        </h2>

        <p role="alert" className="mt-2 text-sm text-slate-500">
          We couldn't find this resume. It may have been removed or the link may be incorrect.
        </p>
      </div>
    );
  }

  const d = q.data;
  const targetRole = role || d.last?.targetRole || "";
  const lvl = level || d.last?.level || "student";

  return (
    <div className="mx-auto max-w-5xl space-y-7">

      {/* Resume Header */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827] sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-500">
              <span>◈</span>
              RESUME OVERVIEW
            </span>

            <span className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-500 dark:border-slate-700">
              Version {d.version}
            </span>
          </div>

          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-500/10 text-2xl text-indigo-500">
              ▤
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="break-words text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                {d.title}
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Manage your resume, review AI insights and improve your content.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">
            <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <span className="text-indigo-500">▤</span>
              Version {d.version}
            </div>

            <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <span className={d.analysis ? "text-emerald-500" : "text-amber-500"}>
                {d.analysis ? "✓" : "○"}
              </span>
              {d.analysis ? "Analysis completed" : "Analysis pending"}
            </div>
          </div>
        </div>
      </section>

      {/* Analysis Pending */}
      {!d.analysis && (
        <section className={card}>
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-xl text-amber-500">
              ✦
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Ready for AI analysis
              </h2>

              <p className="mt-1 text-sm leading-6 text-slate-500">
                This resume version hasn't been analysed yet. Enter your target role and experience level to generate your report.
              </p>
            </div>
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="targetRole"
                className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Target job role
              </label>

              <input
                id="targetRole"
                className={field}
                placeholder="e.g. Data Analyst"
                value={targetRole}
                maxLength={80}
                disabled={run.isPending}
                onChange={(e) => setRole(e.target.value)}
              />
            </div>

            <div>
              <label
                htmlFor="experienceLevel"
                className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Experience level
              </label>

              <select
                id="experienceLevel"
                className={field}
                value={lvl}
                disabled={run.isPending}
                onChange={(e) => setLevel(e.target.value)}
              >
                <option value="student">Student or fresher</option>
                <option value="experienced">Experienced professional</option>
              </select>
            </div>
          </div>

          <button
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={run.isPending || targetRole.trim().length < 2}
            onClick={() => run.mutate({ targetRole, level: lvl })}
          >
            {run.isPending ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Analysing your resume...
              </>
            ) : (
              <>
                ✦ Analyse Version {d.version}
              </>
            )}
          </button>

          {run.error && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-500"
            >
              {run.error.message}
            </div>
          )}
        </section>
      )}

      {/* Analysis Results */}
      {d.analysis && (
        <>
          <div className="flex items-center gap-3">
            <div className="h-9 w-1 rounded-full bg-indigo-500" />
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Analysis report
              </h2>
              <p className="text-sm text-slate-500">
                Detailed evaluation of your resume.
              </p>
            </div>
          </div>

          <Results data={d.analysis} />

          <div className="pt-2">
            <div className="mb-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                AI resume improvements
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Review suggested improvements to your resume content.
              </p>
            </div>

            <Rewrites
              key={d.analysis.id}
              data={d.analysis}
              resumeId={id}
              onApplied={() => client.invalidateQueries()}
            />
          </div>
        </>
      )}

      {/* Version Comparison */}
      {d.versions >= 2 && (
        <section className="space-y-4 pt-2">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Version comparison
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Compare different versions of your resume.
            </p>
          </div>

          <Compare key={d.versions} resumeId={id} />
        </section>
      )}

    </div>
  );
}
