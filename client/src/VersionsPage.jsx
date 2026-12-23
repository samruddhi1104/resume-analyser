
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router";
import { api } from "./api";
import { card, dateTime } from "./charts";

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

  const select =
    "rounded border border-slate-300 bg-transparent p-1 dark:border-slate-700";

  return (
    <div className={`${card} overflow-x-auto`}>
      <div className="mb-3 flex flex-wrap gap-3">
        <select
          className={select}
          value={resumeId}
          onChange={(e) => setResumeId(e.target.value)}
          aria-label="Resume"
        >
          <option value="">All resumes</option>
          {q.data?.resumes.map((r) => (
            <option key={r.id} value={r.id}>
              {r.title}
            </option>
          ))}
        </select>

        <select
          className={select}
          value={source}
          onChange={(e) => setSource(e.target.value)}
          aria-label="Source"
        >
          <option value="">All sources</option>
          <option value="upload">Uploads</option>
          <option value="rewrite">Rewrites</option>
        </select>
      </div>

      {q.isPending && <p>Loading...</p>}

      {q.isError && (
        <p role="alert" className="text-red-600">
          Could not load versions.
        </p>
      )}

      {q.data &&
        (q.data.versions.length === 0 ? (
          <p className="text-slate-500">No versions match.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="text-slate-500">
              <tr>
                <th>Resume</th>
                <th>Version</th>
                <th>Source</th>
                <th>Score</th>
                <th>Created</th>
              </tr>
            </thead>

            <tbody>
              {q.data.versions.map((v) => (
                <tr
                  key={v.id}
                  className="border-t border-slate-200 dark:border-slate-800"
                >
                  <td className="py-1">
                    <Link
                      className="underline"
                      to={`/resumes/${v.resumeId}`}
                    >
                      {v.title}
                    </Link>
                  </td>

                  <td>V{v.number}</td>
                  <td>{v.source}</td>
                  <td>{v.score ?? "–"}</td>
                  <td>{dateTime(v.at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}
    </div>
  );
}
