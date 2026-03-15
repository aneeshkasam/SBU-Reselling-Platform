"use client";

import { useActionState } from "react";

import { reportReasonOptions } from "@/lib/reports";
import {
  reportMessage,
  type ReportMessageState,
} from "./reporting-actions";

type ReportMessageFormProps = {
  messageId: string;
};

const initialState: ReportMessageState = { error: null, success: null };

export function ReportMessageForm({ messageId }: ReportMessageFormProps) {
  const action = reportMessage.bind(null, messageId);
  const [state, formAction, isPending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <label className="field-label" htmlFor={`message-report-reason-${messageId}`}>
          Report reason
        </label>
        <select
          id={`message-report-reason-${messageId}`}
          name="reason"
          defaultValue="HARASSMENT"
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
        <label className="field-label" htmlFor={`message-report-description-${messageId}`}>
          Details
        </label>
        <textarea
          id={`message-report-description-${messageId}`}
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
        {isPending ? "Submitting..." : "Report message"}
      </button>
    </form>
  );
}
