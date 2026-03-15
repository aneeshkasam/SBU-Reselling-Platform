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
    <form action={formAction} className="space-y-4">
      <textarea
        name="content"
        rows={4}
        required
        className="field-textarea"
        placeholder="Send a message..."
      />
      {state.error ? <p className="field-error">{state.error}</p> : null}
      <button
        type="submit"
        disabled={isPending}
        className="button-primary disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isPending ? "Sending..." : "Send message"}
      </button>
    </form>
  );
}
