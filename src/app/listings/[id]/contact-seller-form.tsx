"use client";

import { useActionState } from "react";

import { contactSeller, type ContactSellerState } from "./actions";

type ContactSellerFormProps = {
  listingId: string;
  disabled: boolean;
};

const initialState: ContactSellerState = { error: null };

export function ContactSellerForm({
  listingId,
  disabled,
}: ContactSellerFormProps) {
  const action = contactSeller.bind(null, listingId);
  const [state, formAction, isPending] = useActionState(action, initialState);

  if (disabled) {
    return (
      <div className="surface-card mt-6 px-4 py-3 text-sm text-stone-300">
        This is your listing. Buyers will be able to message you here.
      </div>
    );
  }

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <textarea
        name="content"
        rows={4}
        required
        className="field-textarea"
        placeholder="Hi, is this still available?"
      />
      {state.error ? <p className="field-error">{state.error}</p> : null}
      <button
        type="submit"
        disabled={isPending}
        className="button-primary w-full disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isPending ? "Starting conversation..." : "Contact seller"}
      </button>
    </form>
  );
}
