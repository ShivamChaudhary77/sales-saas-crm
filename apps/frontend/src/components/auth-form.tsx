"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";

import { login, signup } from "@/lib/api";

type AuthFormProps = {
  mode: "login" | "signup";
};

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPending, startTransition] = useTransition();

  const isLogin = mode === "login";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const formData = new FormData(event.currentTarget);

    try {
      setIsSubmitting(true);

      if (isLogin) {
        await login({
          email: String(formData.get("email") ?? ""),
          password: String(formData.get("password") ?? ""),
        });
      } else {
        await signup({
          name: String(formData.get("name") ?? ""),
          companyName: String(formData.get("companyName") ?? ""),
          email: String(formData.get("email") ?? ""),
          password: String(formData.get("password") ?? ""),
        });
      }

      startTransition(() => {
        router.push("/dashboard");
        router.refresh();
      });
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="grid w-full max-w-6xl gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="rounded-[2rem] border border-[var(--border)] bg-[rgba(15,123,108,0.9)] p-8 text-white shadow-[0_24px_80px_rgba(10,40,30,0.24)] md:p-12">
          <p className="text-sm uppercase tracking-[0.32em] text-white/70">SaaS CRM</p>
          <h1
            className="mt-6 max-w-lg text-4xl font-semibold md:text-6xl"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Close more deals with a workspace built for focus.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-white/80 md:text-lg">
            Sign up to create a new tenant workspace and admin account, or log in to
            continue with your existing sales workspace.
          </p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              "JWT-protected API access",
              "Tenant-scoped CRM data",
              "Secure cookie-based session storage",
            ].map((feature) => (
              <div
                key={feature}
                className="rounded-[1.5rem] border border-white/15 bg-white/10 p-4"
              >
                <p className="text-sm font-medium">{feature}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="panel-strong rounded-[2rem] p-8 md:p-12">
          <p className="text-sm uppercase tracking-[0.28em] text-[var(--muted)]">
            {isLogin ? "Welcome back" : "Create your workspace"}
          </p>
          <h2
            className="mt-4 text-3xl font-semibold md:text-4xl"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            {isLogin ? "Log in to your CRM" : "Start your free CRM setup"}
          </h2>
          <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
            {!isLogin ? (
              <Field label="Name" name="name" placeholder="Avery Morgan" />
            ) : null}

            {!isLogin ? (
              <Field label="Company name" name="companyName" placeholder="Northwind Labs" />
            ) : null}

            <Field label="Email" name="email" type="email" placeholder="you@company.com" />
            <Field
              label="Password"
              name="password"
              type="password"
              placeholder="At least 6 characters"
            />

            {error ? (
              <div className="rounded-2xl border border-[rgba(199,104,61,0.28)] bg-[rgba(199,104,61,0.08)] px-4 py-3 text-sm text-[var(--warning)]">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting || isPending}
              className="w-full rounded-2xl bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--primary-dark)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting || isPending ? "Working..." : isLogin ? "Log in" : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-sm text-[var(--muted)]">
            {isLogin ? "Need an account?" : "Already have an account?"}{" "}
            <Link
              href={isLogin ? "/signup" : "/login"}
              className="font-semibold text-[var(--primary-dark)]"
            >
              {isLogin ? "Create one here" : "Log in here"}
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}

type FieldProps = {
  label: string;
  name: string;
  placeholder: string;
  type?: string;
};

function Field({ label, name, placeholder, type = "text" }: FieldProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-[var(--muted)]">{label}</span>
      <input
        className="w-full rounded-2xl border border-[var(--border)] bg-white/80 px-4 py-3 outline-none transition focus:border-[rgba(15,123,108,0.45)] focus:ring-4 focus:ring-[rgba(15,123,108,0.12)]"
        name={name}
        type={type}
        placeholder={placeholder}
        required
      />
    </label>
  );
}
