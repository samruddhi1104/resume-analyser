
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router";
import { api } from "./api";
import { dateTime } from "./charts";

export default function VersionsPage() {
  const [resumeId, setResumeId] = useState("");
  const [source, setSource] = useState("");

  const params = new URLSearchParams({
    ...(resumeId && { resumeId }),
    ...(source && { source }),
  }).toString();

  const q = useQuery({
    queryKey: ["versions", params],
    queryFn: () => api(`/versions?${params}`),
  });

  const versions = q.data?.versions ?? [];
  const totalVersions = versions.length;
  const uploadCount = versions.filter((v) => v.source === "upload").length;
  const rewriteCount = versions.filter((v) => v.source === "rewrite").length;
  const averageScore =
    versions.filter((v) => v.score != null).length > 0
      ? Math.round(
          versions
            .filter((v) => v.score != null)
            .reduce((sum, v) => sum + v.score, 0) /
            versions.filter((v) => v.score != null).length
        )
      : null;

  const inputClass =
    "rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:focus:border-indigo-500 dark:focus:ring-indigo-950";

  const stats = [
    {
      label: "Total versions",
      value: totalVersions,
      description: "Matching your filters",
      icon: "◷",
    },
    {
      label: "Uploads",
      value: uploadCount,
      description: "Original resume uploads",
      icon: "↑",
    },
    {
      label: "Rewrites",
      value: rewriteCount,
      description: "Updated resume versions",
      icon: "✎",
    },
    {
      label: "Average score",
      value: averageScore == null ? "—" : `${averageScore}/100`,
      description: "Across available scores",
      icon: "↗",
    },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-500">
            Resume management
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Version history
          </h1>
          <p className="mt-2 max-w-xl text-sm text-slate-500 dark:text-slate-400">
            Track every upload and improvement made to your resumes in one place.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          <span className="font-semibold text-slate-900 dark:text-white">
            {totalVersions}
          </span>{" "}
          versions found
        </div>
      </div>

      {q.isError && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
        >
          Could not load version history. Please try refreshing the page.
        </div>
      )}

      {q.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    {stat.label}
                  </p>
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-lg text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                    {stat.icon}
                  </span>
                </div>
                <p className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                  {stat.description}
                </p>
              </div>
            ))}
          </div>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-100 p-5 dark:border-slate-800 sm:p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                    All versions
                  </h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Browse and filter your resume activity.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setResumeId("");
                    setSource("");
                  }}
                  className="self-start rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Reset filters
                </button>
              </div>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <select
                  className={`${inputClass} min-w-0 flex-1`}
                  value={resumeId}
                  onChange={(e) => setResumeId(e.target.value)}
                  aria-label="Filter by resume"
                >
                  <option value="">All resumes</option>
                  {q.data?.resumes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title}
                    </option>
                  ))}
                </select>

                <select
                  className={`${inputClass} sm:w-52`}
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  aria-label="Filter by source"
                >
                  <option value="">All sources</option>
                  <option value="upload">Uploads</option>
                  <option value="rewrite">Rewrites</option>
                </select>
              </div>
            </div>

            {versions.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-2xl text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                  ◷
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
                  No versions found
                </h3>
                <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
                  There are no versions matching these filters. Try changing
                  your filters or upload a resume to get started.
                </p>
                {(resumeId || source) && (
                  <button
                    type="button"
                    onClick={() => {
                      setResumeId("");
                      setSource("");
                    }}
                    className="mt-5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-950/50 dark:text-slate-400">
                      <th className="px-6 py-4">Resume</th>
                      <th className="px-6 py-4">Version</th>
                      <th className="px-6 py-4">Source</th>
                      <th className="px-6 py-4">Score</th>
                      <th className="px-6 py-4">Created</th>
                      <th className="px-6 py-4">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {versions.map((v) => (
                      <tr
                        key={v.id}
                        className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-6 py-4">
                          <p className="max-w-[230px] truncate font-semibold text-slate-800 dark:text-slate-200">
                            {v.title}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            Resume document
                          </p>
                        </td>

                        <td className="px-6 py-4">
                          <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
                            V{v.number}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
                              v.source === "upload"
                                ? "bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300"
                                : "bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300"
                            }`}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            {v.source === "upload" ? "Upload" : "Rewrite"}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {v.score ?? "—"}
                          </span>
                          {v.score != null && (
                            <span className="ml-1 text-xs text-slate-400">
                              /100
                            </span>
                          )}
                        </td>

                        <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
                          {dateTime(v.at)}
                        </td>

                        <td className="px-6 py-4">
                          <Link
                            to={`/resumes/${v.resumeId}`}
                            className="inline-flex items-center gap-1 font-semibold text-indigo-600 transition hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                          >
                            View resume <span aria-hidden="true">→</span>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {versions.length > 0 && (
              <div className="border-t border-slate-100 px-6 py-4 text-xs text-slate-400 dark:border-slate-800 dark:text-slate-500">
                Showing {versions.length} matching version
                {versions.length === 1 ? "" : "s"}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
