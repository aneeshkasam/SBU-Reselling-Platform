"use client";

import { useActionState } from "react";

import { toggleFavorite, type FavoriteState } from "./favorite-actions";

type FavoriteButtonProps = {
  listingId: string;
  isFavorited: boolean;
  compact?: boolean;
};

const initialState: FavoriteState = { error: null };

export function FavoriteButton({
  listingId,
  isFavorited,
  compact = false,
}: FavoriteButtonProps) {
  const action = toggleFavorite.bind(null, listingId);
  const [state, formAction, isPending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-3">
      <button
        type="submit"
        disabled={isPending}
        className={`button-secondary ${compact ? "listing-save-button" : "w-full"} disabled:cursor-not-allowed disabled:opacity-70`}
      >
        {isPending
          ? "Updating..."
          : isFavorited
            ? "Remove from saved listings"
            : "Save listing"}
      </button>
      {state.error ? <p className="field-error">{state.error}</p> : null}
    </form>
  );
}
