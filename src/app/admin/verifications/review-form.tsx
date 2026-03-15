"use client";

import { useActionState } from "react";

import {
  reviewVerification,
  type VerificationReviewState,
} from "./actions";

type ReviewFormProps = {
  verificationId: string;
};

const initialState: VerificationReviewState = { error: null };

export function ReviewForm({ verificationId }: ReviewFormProps) {
  const action = reviewVerification.bind(null, verificationId);
  const [state, formAction, isPending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <label className="field-label" htmlFor={`status-${verificationId}`}>
          Decision
        </label>
        <select
          id={`status-${verificationId}`}
          name="status"
          defaultValue="VERIFIED"
          className="field-select"
        >
          <option value="VERIFIED">Approve</option>
          <option value="REJECTED">Reject</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="field-label" htmlFor={`reviewerNote-${verificationId}`}>
          Reviewer note
        </label>
        <textarea
          id={`reviewerNote-${verificationId}`}
          name="reviewerNote"
          rows={3}
          className="field-textarea"
          placeholder="Optional note for the student"
        />
      </div>

      {state.error ? <p className="field-error">{state.error}</p> : null}

      <button
        type="submit"
        disabled={isPending}
        className="button-primary disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isPending ? "Saving..." : "Save decision"}
      </button>
    </form>
  );
}
