
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import { api } from "./api";

const input =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:bg-slate-900";

export default function AuthPage({ mode }) {
  const client = useQueryClient();
  const isRegister = mode === "register";

  const submit = useMutation({
    mutationFn: (values) => api(`/auth/${mode}`, values),
    onSuccess: ({ user }) => client.setQueryData(["me"], user),
  });

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4 py-12 dark:bg-[#080d1a]">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-indigo-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-violet-400/15 blur-3xl" />

      <div className="relative w-full max-w-md">
        {/* Brand */}
        <Link
          to="/"
          className="mb-8 flex items-center justify-center gap-3"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-xl font-bold text-white shadow-lg shadow-indigo-500/25">
            R
          </div>
          <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Resume<span className="text-indigo-500">IQ</span>
          </span>
        </Link>

        {/* Auth card */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-xl shadow-slate-200/50 sm:p-9 dark:border-slate-800 dark:bg-[#111827] dark:shadow-black/20">
          {/* Heading */}
          <div className="mb-8">
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-2xl dark:bg-indigo-500/10">
              {isRegister ? "✦" : "↗"}
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {isRegister ? "Create your account" : "Welcome back"}
            </h1>

            <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
              {isRegister
                ? "Get started and take the next step in your career."
                : "Log in to continue improving your resume."}
            </p>
          </div>

          {/* Form */}
          <form
            className="space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              submit.mutate(
                Object.fromEntries(new FormData(e.currentTarget))
              );
            }}
          >
            {isRegister && (
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Full name
                </label>
                <input
                  id="name"
                  className={input}
                  name="name"
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                  minLength={2}
                />
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                Email address
              </label>
              <input
                id="email"
                className={input}
                name="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                Password
              </label>
              <input
                id="password"
                className={input}
                name="password"
                type="password"
                placeholder="Enter your password"
                autoComplete={isRegister ? "new-password" : "current-password"}
                required
                minLength={8}
              />
              {isRegister && (
                <p className="mt-2 text-xs text-slate-400">
                  Use at least 8 characters.
                </p>
              )}
            </div>

            {submit.error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400"
              >
                {submit.error.message}
              </div>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/25 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              disabled={submit.isPending}
            >
              {submit.isPending
                ? "Please wait..."
                : isRegister
                  ? "Create account"
                  : "Log in"}

              {!submit.isPending && <span>→</span>}
            </button>
          </form>

          {/* Switch login/register */}
          <div className="mt-7 border-t border-slate-100 pt-6 text-center dark:border-slate-800">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {isRegister
                ? "Already have an account?"
                : "Don't have an account?"}
              {" "}
              <Link
                className="font-semibold text-indigo-600 transition hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                to={isRegister ? "/login" : "/register"}
              >
                {isRegister ? "Log in" : "Create account"}
              </Link>
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          ResumeIQ · Your career, made clearer.
        </p>
      </div>
    </main>
  );
}
