"use client";

import Link from "next/link";
import { useActionState, useRef } from "react";

import {
  listingCategoryOptions,
  listingConditionOptions,
} from "@/lib/listings";
import { createListing, type CreateListingState } from "./actions";
import { AiAssistButton } from "./ai-assist-button";

const initialState: CreateListingState = { error: null };

export function CreateListingForm() {
  const titleRef = useRef<HTMLInputElement>(null);
  const categoryRef = useRef<HTMLInputElement>(null);
  const conditionRef = useRef<HTMLSelectElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const [state, formAction, isPending] = useActionState(
    createListing,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-2">
        <label className="field-label" htmlFor="title">
          Title
        </label>
        <input
          id="title"
          name="title"
          type="text"
          required
          ref={titleRef}
          className="field-input"
          placeholder="TI-84 calculator"
        />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <label className="field-label" htmlFor="price">
            Price
          </label>
          <input
            id="price"
            name="price"
            type="number"
            min="0"
            step="0.01"
            required
            className="field-input"
            placeholder="45.00"
          />
        </div>

        <div className="space-y-2">
          <label className="field-label" htmlFor="category">
            Category
          </label>
          <input
            id="category"
            name="category"
            type="text"
            required
            ref={categoryRef}
            list="listing-category-options"
            className="field-input"
            placeholder="Electronics"
          />
          <datalist id="listing-category-options">
            {listingCategoryOptions.map((categoryOption) => (
              <option key={categoryOption} value={categoryOption} />
            ))}
          </datalist>
          <p className="field-help">
            Pick one of the common categories or type your own if it is not
            listed.
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <label className="field-label" htmlFor="condition">
          Condition
        </label>
        <select
          id="condition"
          name="condition"
          defaultValue={listingConditionOptions[2]?.value}
          ref={conditionRef}
          className="field-select"
        >
          {listingConditionOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <label className="field-label" htmlFor="description">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          required
          rows={6}
          ref={descriptionRef}
          className="field-textarea"
          placeholder="Describe the item, what condition it is in, and anything the buyer should know."
        />
      </div>

      <div className="space-y-2">
        <label className="field-label" htmlFor="images">
          Photos
        </label>
        <input
          id="images"
          name="images"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          className="field-input text-sm text-stone-300 file:mr-4 file:rounded-full file:border-0 file:bg-[#d63031] file:px-4 file:py-2 file:font-medium file:text-white"
        />
        <p className="field-help">
          Upload up to a few clear photos. Supported: JPG, PNG, WebP.
        </p>
      </div>

      <AiAssistButton
        getPayload={() => ({
          title: titleRef.current?.value ?? "",
          category: categoryRef.current?.value ?? "",
          condition: conditionRef.current?.value ?? listingConditionOptions[2].value,
          description: descriptionRef.current?.value ?? "",
        })}
        applySuggestions={(result) => {
          if (categoryRef.current && !categoryRef.current.value.trim()) {
            categoryRef.current.value = result.suggestedCategory;
          }

          if (descriptionRef.current) {
            descriptionRef.current.value = result.suggestedDescription;
          }
        }}
      />

      {state.error ? <p className="field-error">{state.error}</p> : null}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="button-primary disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isPending ? "Publishing..." : "Publish listing"}
        </button>
        <Link
          href="/dashboard"
          className="button-secondary"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
