"use client";

import { useActionState } from "react";

import { reportReasonOptions } from "@/lib/reports";
import {
  reportListing,
  type ReportListingState,
} from "./reporting-actions";

type ReportListingFormProps = {
  listingId: string;
};

const initialState: ReportListingState = { error: null, success: null };

export function ReportListingForm({ listingId }: ReportListingFormProps) {
  const action = reportListing.bind(null, listingId);
  const [state, formAction, isPending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <div className="space-y-2">
        <label className="field-label" htmlFor={`listing-report-reason-${listingId}`}>
          Report reason
        </label>
        <select
          id={`listing-report-reason-${listingId}`}
          name="reason"
          defaultValue="MISLEADING_DESCRIPTION"
          className="field-select"
        >
          {reportReasonOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <label className="field-label" htmlFor={`listing-report-description-${listingId}`}>
          Details
        </label>
        <textarea
          id={`listing-report-description-${listingId}`}
          name="description"
          rows={3}
          className="field-textarea"
          placeholder="Optional details for the moderation team"
        />
      </div>

      {state.error ? <p className="field-error">{state.error}</p> : null}
      {state.success ? (
        <p className="text-sm text-amber-100">{state.success}</p>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="button-secondary w-full disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isPending ? "Submitting..." : "Report listing"}
      </button>
    </form>
  );
}
