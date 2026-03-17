"use client";

import { useActionState } from "react";

import {
  moderateListing,
  type AdminActionState,
} from "./actions";

type ModerateListingFormProps = {
  listingId: string;
  isRemoved: boolean;
};

const initialState: AdminActionState = { error: null };

export function ModerateListingForm({
  listingId,
  isRemoved,
}: ModerateListingFormProps) {
  const action = moderateListing.bind(null, listingId);
  const [state, formAction, isPending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="admin-action-row">
      {!isRemoved ? (
        <>
          <button
            type="submit"
            name="decision"
            value="REMOVE_LISTING"
            disabled={isPending}
            className="button-primary disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isPending ? "Saving..." : "Remove listing"}
          </button>
          <button
            type="submit"
            name="decision"
            value="KEEP_ACTIVE"
            disabled={isPending}
            className="button-secondary disabled:cursor-not-allowed disabled:opacity-70"
          >
            Keep active
          </button>
        </>
      ) : (
        <button
          type="submit"
          name="decision"
          value="RESTORE_LISTING"
          disabled={isPending}
          className="button-secondary disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isPending ? "Saving..." : "Restore listing"}
        </button>
      )}
      {state.error ? <p className="field-error">{state.error}</p> : null}
    </form>
  );
}
