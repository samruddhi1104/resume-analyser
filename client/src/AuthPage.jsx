
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import { api } from "./api";

const input =
  "w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-700";

export default function AuthPage({ mode }) {
  const client = useQueryClient();
  const isRegister = mode === "register";

  const submit = useMutation({
    mutationFn: (values) => api(`/auth/${mode}`, values),
    onSuccess: ({ user }) => client.setQueryData(["me"], user),
  });

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-6">
      <h1 className="mb-6 text-2xl font-semibold">
        {isRegister ? "Create account" : "Log in"}
      </h1>

      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          submit.mutate(Object.fromEntries(new FormData(e.currentTarget)));
        }}
      >
        {isRegister && (
          <input className={input} name="name" placeholder="Name" required minLength={2} />
        )}

        <input className={input} name="email" type="email" placeholder="Email" required />
        <input className={input} name="password" type="password" placeholder="Password" required minLength={8} />

        {submit.error && (
          <p role="alert" className="text-sm text-red-600">
            {submit.error.message}
          </p>
        )}

        <button
          className="w-full rounded-lg bg-indigo-600 py-2 text-white disabled:opacity-50"
          disabled={submit.isPending}
        >
          {submit.isPending ? "Please wait..." : isRegister ? "Register" : "Log in"}
        </button>
      </form>

      <Link className="mt-4 text-sm underline" to={isRegister ? "/login" : "/register"}>
        {isRegister ? "I already have an account" : "Create an account"}
      </Link>
    </main>
  );
}
