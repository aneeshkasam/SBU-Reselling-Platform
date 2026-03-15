"use client";

import { useActionState } from "react";

import { reportStatusOptions } from "@/lib/reports";
import {
  updateReportStatus,
  type ReviewReportState,
} from "./actions";

type ReviewReportFormProps = {
  reportId: string;
  currentStatus: string;
};

const initialState: ReviewReportState = { error: null };

export function ReviewReportForm({
  reportId,
  currentStatus,
}: ReviewReportFormProps) {
  const action = updateReportStatus.bind(null, reportId);
  const [state, formAction, isPending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-3">
      <select
        name="status"
        defaultValue={currentStatus}
        className="field-select"
      >
        {reportStatusOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {state.error ? <p className="field-error">{state.error}</p> : null}
      <button
        type="submit"
        disabled={isPending}
        className="button-primary disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isPending ? "Saving..." : "Update status"}
      </button>
    </form>
  );
}
