"use client";

import { startTransition, useState } from "react";

type AiAssistButtonProps = {
  getPayload: () => {
    title: string;
    category: string;
    condition: string;
    description: string;
  };
  applySuggestions: (result: {
    suggestedCategory: string;
    suggestedDescription: string;
    sellingTips: string[];
  }) => void;
};

export function AiAssistButton({
  getPayload,
  applySuggestions,
}: AiAssistButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tips, setTips] = useState<string[]>([]);

  async function onClick() {
    const payload = getPayload();

    if (!payload.title.trim()) {
      setError("Add a title first so the AI has enough context.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/ai/listing-assist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as
        | {
            suggestedCategory: string;
            suggestedDescription: string;
            sellingTips: string[];
          }
        | { error?: string };

      if (!response.ok || !("suggestedDescription" in data)) {
        setError(("error" in data ? data.error : undefined) ?? "AI assistance was unavailable.");
        return;
      }

      setTips(data.sellingTips);
      startTransition(() => {
        applySuggestions(data);
      });
    } catch {
      setError("AI assistance was unavailable.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="ai-row">
      <button
        type="button"
        onClick={onClick}
        disabled={isLoading}
        className="button-secondary ai-button-small disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isLoading ? "Generating..." : "Generate with AI"}
      </button>

      {error ? <p className="field-error mt-3">{error}</p> : null}

      {tips.length > 0 ? (
        <div className="mt-3">
          <p className="text-sm text-stone-300">Quick selling tips:</p>
          <ul className="mt-2 space-y-2 text-sm text-stone-400">
            {tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
