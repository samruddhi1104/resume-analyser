
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router";
import { api } from "./api";
import { card } from "./charts";
import Compare from "./Compare";
import Results from "./Results";
import Rewrites from "./Rewrites";

const field =
  "rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-700";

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

  if (q.isPending) return <p>Loading...</p>;

  if (q.isError)
    return (
      <p role="alert" className="text-red-600">
        Resume not found.
      </p>
    );

  const d = q.data;
  const targetRole = role || d.last?.targetRole || "";
  const lvl = level || d.last?.level || "student";

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">
        {d.title}{" "}
        <span className="text-base font-normal text-slate-500">
          V{d.version}
        </span>
      </h1>

      {d.analysis ? (
        <>
          <Results data={d.analysis} />

          <Rewrites
            key={d.analysis.id}
            data={d.analysis}
            resumeId={id}
            onApplied={() => client.invalidateQueries()}
          />
        </>
      ) : (
        <div className={`${card} space-y-3`}>
          <p>V{d.version} has not been analysed yet.</p>

          <div className="flex flex-wrap gap-3">
            <input
              className={field}
              placeholder="Target role"
              value={targetRole}
              maxLength={80}
              onChange={(e) => setRole(e.target.value)}
            />

            <select
              className={field}
              value={lvl}
              onChange={(e) => setLevel(e.target.value)}
              aria-label="Experience level"
            >
              <option value="student">Student or fresher</option>
              <option value="experienced">Experienced professional</option>
            </select>

            <button
              className="rounded-lg bg-indigo-600 px-4 py-2 text-white disabled:opacity-50"
              disabled={run.isPending || targetRole.trim().length < 2}
              onClick={() => run.mutate({ targetRole, level: lvl })}
            >
              {run.isPending ? "Analysing..." : `Analyse V${d.version}`}
            </button>
          </div>

          {run.error && (
            <p role="alert" className="text-red-600">
              {run.error.message}
            </p>
          )}
        </div>
      )}

      {d.versions >= 2 && <Compare key={d.versions} resumeId={id} />}
    </div>
  );
}
