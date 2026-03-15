"use client";

import Link from "next/link";
import { useActionState } from "react";

import { authenticate } from "./actions";

const initialState: { error?: string } = {};

export function SignInForm() {
  const [state, formAction, isPending] = useActionState(
    authenticate,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-5">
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
          placeholder="Enter your password"
        />
      </div>

      {state?.error ? <p className="field-error">{state.error}</p> : null}

      <button
        type="submit"
        disabled={isPending}
        className="button-primary w-full disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isPending ? "Signing in..." : "Sign in"}
      </button>

      <p className="text-sm text-stone-400">
        Need an account?{" "}
        <Link className="link-accent" href="/sign-up">
          Create one here.
        </Link>
      </p>
    </form>
  );
}
