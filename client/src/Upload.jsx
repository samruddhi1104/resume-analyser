
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";

const field =
  "w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-700";

async function post(path, body) {
  const res = await fetch(path, {
    method: "POST",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body && JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) throw new Error(data.error ?? "Request failed");

  return data;
}

export default function Upload() {
  const [role, setRole] = useState("");
  const [level, setLevel] = useState("student");
  const [step, setStep] = useState("");
  const [error, setError] = useState("");
  const [savedId, setSavedId] = useState("");

  const navigate = useNavigate();
  const client = useQueryClient();

  const busy = step !== "";

  async function start(file) {
    setError("");
    setSavedId("");

    if (file.size > 5 * 1024 * 1024) {
      return setError("File is larger than 5MB");
    }

    let id = "";

    try {
      setStep("Reading your resume...");

      const body = new FormData();
      body.append("resume", file);

      const res = await fetch("/api/resumes", {
        method: "POST",
        body,
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) throw new Error(data.error ?? "Upload failed");

      id = data.id;
      setSavedId(id);

      setStep("Structuring your resume...");
      await post(`/api/resumes/${id}/parse`);

      setStep("Analysing your resume...");
      await post(`/api/resumes/${id}/analyse`, {
        targetRole: role,
        level,
      });

      await client.invalidateQueries();
      navigate(`/resumes/${id}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setStep("");
    }
  }

  return (
    <section className="max-w-xl space-y-3">
      <h1 className="text-xl font-semibold">Analyse a resume</h1>

      <input
        className={field}
        placeholder="Target role, e.g. HR Analyst"
        value={role}
        maxLength={80}
        onChange={(e) => setRole(e.target.value)}
      />

      <select
        className={field}
        value={level}
        onChange={(e) => setLevel(e.target.value)}
        aria-label="Experience level"
      >
        <option value="student">Student or fresher</option>
        <option value="experienced">Experienced professional</option>
      </select>

      <label className="block">
        <span className="mb-2 block font-medium">
          Upload your resume (PDF, up to 5MB)
        </span>

        <input
          type="file"
          accept="application/pdf"
          disabled={busy || role.trim().length < 2}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void start(file);
            e.target.value = "";
          }}
        />
      </label>

      {busy && <p role="status">{step}</p>}

      {error && (
        <p role="alert" className="text-red-600">
          {error}
        </p>
      )}

      {error && savedId && (
        <p>
          Your upload was saved.{" "}
          <Link className="underline" to={`/resumes/${savedId}`}>
            Open it
          </Link>{" "}
          and try the analysis again.
        </p>
      )}
    </section>
  );
}
