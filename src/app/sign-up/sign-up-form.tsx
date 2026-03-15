"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export function SignUpForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function onSubmit(formData: FormData) {
    setError(null);

    const payload = Object.fromEntries(formData.entries());

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const data = (await response.json()) as { error?: string };
      setError(data.error ?? "Unable to create your account");
      return;
    }

    startTransition(() => {
      router.push("/sign-in");
    });
  }

  return (
    <form
      action={onSubmit}
      className="space-y-5"
    >
      <div className="space-y-2">
        <label className="field-label" htmlFor="fullName">
          Full name
        </label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          required
          className="field-input"
          placeholder="Jane Doe"
        />
      </div>

      <div className="space-y-2">
        <label className="field-label" htmlFor="email">
          Stony Brook email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="field-input"
          placeholder="student@stonybrook.edu"
        />
      </div>

      <div className="space-y-2">
        <label className="field-label" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          className="field-input"
          placeholder="At least 8 characters"
        />
      </div>

      <div className="space-y-2">
        <label className="field-label" htmlFor="confirmPassword">
          Confirm password
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          required
          className="field-input"
          placeholder="Re-enter your password"
        />
      </div>

      {error ? <p className="field-error">{error}</p> : null}

      <button
        type="submit"
        disabled={isPending}
        className="button-primary w-full disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isPending ? "Creating account..." : "Create account"}
      </button>

      <p className="text-sm text-stone-400">
        Already registered?{" "}
        <Link className="link-accent" href="/sign-in">
          Sign in.
        </Link>
      </p>
    </form>
  );
}
