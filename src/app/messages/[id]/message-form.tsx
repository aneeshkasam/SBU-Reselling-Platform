"use client";

import { useActionState } from "react";

import { sendMessage, type SendMessageState } from "./actions";

type MessageFormProps = {
  conversationId: string;
};

const initialState: SendMessageState = { error: null };

export function MessageForm({ conversationId }: MessageFormProps) {
  const action = sendMessage.bind(null, conversationId);
  const [state, formAction, isPending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-3">
      <textarea
        name="content"
        rows={3}
        required
        className="field-textarea min-h-24 resize-none"
        placeholder="Type a message..."
      />
      {state.error ? <p className="field-error">{state.error}</p> : null}
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-stone-400">
          Keep pickup details and payment plans in the thread.
        </p>
        <button
          type="submit"
          disabled={isPending}
          className="button-primary disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isPending ? "Sending..." : "Send"}
        </button>
      </div>
    </form>
  );
}
