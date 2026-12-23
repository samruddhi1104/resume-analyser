
const card =
  "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]";

const breakdownLabels = {
  content: "Content",
  impact: "Impact",
  structure: "Structure",
  relevance: "Relevance",
};

function getScoreColor(score) {
  if (score >= 80) return "text-emerald-500";
  if (score >= 60) return "text-amber-500";
  return "text-red-500";
}

function getSeverityStyle(severity) {
  const value = severity?.toLowerCase();

  if (value === "high" || value === "critical") {
    return "bg-red-500/10 text-red-500";
  }

  if (value === "medium") {
    return "bg-amber-500/10 text-amber-500";
  }

  return "bg-blue-500/10 text-blue-500";
}

export default function Results({ data }) {
  const score = Math.max(0, Math.min(100, Number(data.score) || 0));

  const breakdown = Object.entries(data.breakdown ?? {});

  const present = data.keywords?.present ?? [];
  const missing = data.keywords?.missing ?? [];

  return (
    <div className="space-y-6">

      {/* Report Heading */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-500">
          AI Evaluation Report
        </p>

        <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
          Resume analysis results
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Here's how your resume performs and where you can improve.
        </p>
      </div>

      {/* Main Score */}
      <div className={`${card} overflow-hidden`}>
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-between">

          <div>
            <p className="text-sm font-semibold text-slate-500">
              Overall resume score
            </p>

            <p className={`mt-2 text-6xl font-bold tracking-tight ${getScoreColor(score)}`}>
              {score}
              <span className="text-2xl text-slate-400">/100</span>
            </p>

            <p className="mt-3 max-w-sm text-sm text-slate-500">
              Your score reflects the quality, impact, structure and relevance
              of your resume.
            </p>
          </div>

          <div
            className="relative flex h-36 w-36 shrink-0 items-center justify-center rounded-full"
            style={{
              background: `conic-gradient(#6366f1 ${score * 3.6}deg, #e2e8f0 ${score * 3.6}deg)`,
            }}
          >
            <div className="absolute inset-3 flex items-center justify-center rounded-full bg-white dark:bg-[#111827]">
              <div className="text-center">
                <p className="text-3xl font-bold text-slate-900 dark:text-white">
                  {score}%
                </p>
                <p className="text-xs text-slate-500">Score</p>
              </div>
            </div>
          </div>

        </div>

        {data.facts && (
          <div className="mt-7 grid grid-cols-2 gap-3 border-t border-slate-200 pt-5 dark:border-slate-800 sm:grid-cols-3">

            <div>
              <p className="text-xs text-slate-500">Pages</p>
              <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                {data.facts.pages ?? "—"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Resume bullets</p>
              <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                {data.facts.bullets ?? "—"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Bullets with numbers</p>
              <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                {data.facts.bulletsWithNumbers ?? "—"}
              </p>
            </div>

          </div>
        )}
      </div>

      {/* Score Breakdown */}
      <section>
        <h3 className="mb-3 text-lg font-bold text-slate-900 dark:text-white">
          Score breakdown
        </h3>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {breakdown.map(([key, value]) => {
            const percentage = Math.max(
              0,
              Math.min(100, (Number(value) / 25) * 100)
            );

            return (
              <div key={key} className={card}>
                <p className="text-sm text-slate-500">
                  {breakdownLabels[key] ?? key}
                </p>

                <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                  {value}
                  <span className="text-sm font-normal text-slate-400">
                    /25
                  </span>
                </p>

                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-indigo-500 transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Issues */}
      <section className={card}>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Areas to improve
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Suggestions to make your resume stronger.
            </p>
          </div>

          <span className="rounded-full bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-500">
            {data.issues?.length ?? 0} issues
          </span>
        </div>

        {data.issues?.length ? (
          <div className="space-y-4">
            {data.issues.map((issue, index) => (
              <div
                key={index}
                className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
              >
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${getSeverityStyle(issue.severity)}`}>
                    {issue.severity}
                  </span>

                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {issue.title}
                  </h4>
                </div>

                <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {issue.fix}
                </p>

                {issue.quote && (
                  <div className="mt-3 rounded-lg bg-slate-50 p-3 dark:bg-slate-900">
                    <p className="text-xs font-semibold text-slate-500">
                      From your resume
                    </p>
                    <p className="mt-1 text-sm italic text-slate-600 dark:text-slate-300">
                      "{issue.quote}"
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            No improvement issues were reported.
          </p>
        )}
      </section>

      {/* Strengths */}
      <section className={card}>
        <div className="mb-5">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Your strengths
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            What your resume is already doing well.
          </p>
        </div>

        {data.strengths?.length ? (
          <div className="space-y-4">
            {data.strengths.map((strength, index) => (
              <div
                key={index}
                className="flex gap-3 rounded-xl bg-emerald-500/5 p-4"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-sm text-emerald-500">
                  ✓
                </span>

                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {strength.title}
                  </p>

                  {strength.quote && (
                    <p className="mt-1 text-sm italic text-slate-500">
                      "{strength.quote}"
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            No strengths were reported.
          </p>
        )}
      </section>

      {/* Keywords */}
      <section className={card}>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          Keyword analysis
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Keywords identified in your resume and keywords you may want to add.
        </p>

        <div className="mt-5">
          <h4 className="mb-3 text-sm font-semibold text-emerald-500">
            Present keywords ({present.length})
          </h4>

          <div className="flex flex-wrap gap-2">
            {present.length ? present.map((keyword, index) => (
              <span
                key={index}
                className="rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400"
              >
                ✓ {keyword}
              </span>
            )) : (
              <p className="text-sm text-slate-500">No present keywords.</p>
            )}
          </div>
        </div>

        <div className="mt-6">
          <h4 className="mb-3 text-sm font-semibold text-amber-500">
            Missing keywords ({missing.length})
          </h4>

          <div className="flex flex-wrap gap-2">
            {missing.length ? missing.map((keyword, index) => (
              <span
                key={index}
                className="rounded-full bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-600 dark:text-amber-400"
              >
                + {keyword}
              </span>
            )) : (
              <p className="text-sm text-slate-500">No missing keywords.</p>
            )}
          </div>
        </div>
      </section>

    </div>
  );
}
