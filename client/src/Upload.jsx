
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";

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

const features = [
  {
    icon: "◈",
    title: "Resume insights",
    description: "Understand your resume strengths and identify areas that need improvement.",
  },
  {
    icon: "✦",
    title: "AI recommendations",
    description: "Get practical suggestions to improve the quality of your resume.",
  },
  {
    icon: "↗",
    title: "Career alignment",
    description: "Evaluate how well your resume matches your target job role.",
  },
];

export default function Upload() {
  const [role, setRole] = useState("");
  const [level, setLevel] = useState("student");
  const [step, setStep] = useState("");
  const [error, setError] = useState("");
  const [savedId, setSavedId] = useState("");
  const [dragging, setDragging] = useState(false);

  const fileRef = useRef(null);
  const navigate = useNavigate();
  const client = useQueryClient();

  const busy = step !== "";

  async function start(file) {
    setError("");
    setSavedId("");

    if (file.type !== "application/pdf") {
      return setError("Please upload a PDF file.");
    }

    if (file.size > 5 * 1024 * 1024) {
      return setError("File is larger than 5MB.");
    }

    if (file.size === 0) {
      return setError("The selected file is empty.");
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

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);

    if (busy || role.trim().length < 2) return;

    const file = e.dataTransfer.files?.[0];

    if (file) void start(file);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">

      {/* Heading */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111827] sm:p-9">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-500">
            <span>✦</span>
            AI POWERED ANALYSIS
          </span>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Make your resume
            <span className="block text-indigo-500">
              stand out.
            </span>
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
            Upload your resume and discover how to improve it.
            Get an AI-powered evaluation with useful insights,
            strengths and recommendations.
          </p>

          <div className="mt-6 flex flex-wrap gap-3 text-xs font-medium text-slate-500">
            <span className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 dark:bg-slate-800">
              <span className="text-emerald-500">✓</span> PDF supported
            </span>
            <span className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 dark:bg-slate-800">
              <span className="text-emerald-500">✓</span> 5 MB maximum
            </span>
            <span className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 dark:bg-slate-800">
              <span className="text-emerald-500">✓</span> AI evaluation
            </span>
          </div>
        </div>
      </section>

      {/* Upload Form */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] sm:p-8">

        <div className="mb-7">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-lg text-indigo-500">
              01
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Set your career goals
              </h2>
              <p className="text-sm text-slate-500">
                Tell us what opportunity you're targeting.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">

          {/* Target Role */}
          <div>
            <label
              htmlFor="targetRole"
              className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Target job role <span className="text-red-500">*</span>
            </label>

            <input
              id="targetRole"
              type="text"
              placeholder="e.g. Data Analyst"
              value={role}
              maxLength={80}
              disabled={busy}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />

            <p className="mt-2 text-xs text-slate-400">
              What job are you planning to apply for?
            </p>
          </div>

          {/* Experience Level */}
          <div>
            <label
              htmlFor="experienceLevel"
              className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Experience level
            </label>

            <select
              id="experienceLevel"
              value={level}
              disabled={busy}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="student">Student or fresher</option>
              <option value="experienced">Experienced professional</option>
            </select>

            <p className="mt-2 text-xs text-slate-400">
              Select the option that describes you best.
            </p>
          </div>
        </div>

        {/* Upload Section */}
        <div className="mt-9">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-lg text-indigo-500">
                  02
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    Upload your resume
                  </h2>
                  <p className="text-sm text-slate-500">
                    Select your PDF file to get started.
                  </p>
                </div>
              </div>
            </div>

            <span className="hidden rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-500 dark:bg-slate-800 sm:inline-flex">
              PDF · Max 5 MB
            </span>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              if (!busy) setDragging(true);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) {
                setDragging(false);
              }
            }}
            onDrop={handleDrop}
            className={`relative rounded-2xl border-2 border-dashed p-8 text-center transition-all sm:p-12 ${
              dragging
                ? "border-indigo-500 bg-indigo-500/10"
                : "border-slate-300 bg-slate-50 hover:border-indigo-400 hover:bg-indigo-50/50 dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-indigo-500 dark:hover:bg-indigo-500/5"
            } ${busy ? "pointer-events-none opacity-60" : ""}`}
          >
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/10 text-3xl text-indigo-500">
              ⇧
            </div>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {dragging
                ? "Drop your resume here"
                : "Drag and drop your resume"}
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              or browse your computer to choose a file
            </p>

            <button
              type="button"
              disabled={busy || role.trim().length < 2}
              onClick={() => fileRef.current?.click()}
              className="mt-6 rounded-xl bg-indigo-600 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Browse files
            </button>

            <input
              ref={fileRef}
              type="file"
              accept="application/pdf,.pdf"
              disabled={busy || role.trim().length < 2}
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void start(file);
                e.target.value = "";
              }}
            />

            <p className="mt-5 text-xs text-slate-400">
              PDF documents only · Maximum file size 5 MB
            </p>
          </div>

          {role.trim().length < 2 && (
            <p className="mt-3 flex items-center gap-2 text-xs text-amber-500">
              <span>ⓘ</span>
              Enter your target job role to enable resume upload.
            </p>
          )}
        </div>

        {/* Processing Status */}
        {busy && (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 flex items-center gap-4 rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4"
          >
            <div className="h-7 w-7 shrink-0 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />

            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Analysing your resume
              </p>
              <p className="mt-1 text-xs text-slate-500">{step}</p>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-500/20 bg-red-500/5 p-4"
          >
            <p className="text-sm font-semibold text-red-500">
              Something went wrong
            </p>

            <p className="mt-1 text-sm text-red-500/80">{error}</p>

            {savedId && (
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                Your upload was saved.{" "}
                <Link
                  className="font-semibold text-indigo-500 underline"
                  to={`/resumes/${savedId}`}
                >
                  Open your resume
                </Link>{" "}
                and try the analysis again.
              </p>
            )}
          </div>
        )}
      </section>

      {/* Feature Cards */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            What you'll get
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Useful insights to help improve your resume.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {features.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:shadow-md dark:border-slate-800 dark:bg-[#111827]"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-xl text-indigo-500">
                {item.icon}
              </div>

              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {item.title}
              </h3>

              <p className="mt-2 text-xs leading-6 text-slate-500">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
