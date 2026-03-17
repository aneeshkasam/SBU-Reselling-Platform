"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";

import {
  listingCategoryOptions,
  listingConditionOptions,
} from "@/lib/listings";
import { createListing, type CreateListingState } from "./actions";
import { AiAssistButton } from "./ai-assist-button";

const initialState: CreateListingState = { error: null };
const fieldGroup = "space-y-2";
const threeColumnFields = "grid gap-5 md:grid-cols-3";
const disabledPrimaryButton =
  "button-primary disabled:cursor-not-allowed disabled:opacity-70";

export function CreateListingForm() {
  const titleRef = useRef<HTMLInputElement>(null);
  const categoryRef = useRef<HTMLInputElement>(null);
  const conditionRef = useRef<HTMLSelectElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const imagesRef = useRef<HTMLInputElement>(null);
  const previewUrlsRef = useRef<string[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [state, formAction, isPending] = useActionState(
    createListing,
    initialState,
  );

  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  function updateSelectedFiles(files: File[]) {
    previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    const nextUrls = files.map((file) => URL.createObjectURL(file));
    previewUrlsRef.current = nextUrls;
    setSelectedFiles(files);
    setPreviewUrls(nextUrls);
  }

  return (
    <form action={formAction} className="post-form">
      <section className="post-section">
        <div className="post-section-top">
          <div>
            <p className="eyebrow eyebrow-muted">Basics</p>
            <h2 className="post-section-title">Start with the essentials</h2>
          </div>
          <p className="field-help post-section-copy">
            Use a title buyers would actually search for.
          </p>
        </div>

        <div className={fieldGroup}>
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

        <div className={threeColumnFields}>
          <div className={fieldGroup}>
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

          <div className={fieldGroup}>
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
          </div>

          <div className={fieldGroup}>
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
        </div>
      </section>

      <section className="post-section">
        <div className="post-section-top">
          <div>
            <p className="eyebrow eyebrow-muted">Description</p>
            <h2 className="post-section-title">Tell buyers what matters</h2>
          </div>
          <p className="field-help post-section-copy">
            Mention condition, included accessories, pickup expectations, and any flaws.
          </p>
        </div>

        <div className={fieldGroup}>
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
          <AiAssistButton
            getPayload={() => ({
              title: titleRef.current?.value ?? "",
              category: categoryRef.current?.value ?? "",
              condition:
                conditionRef.current?.value ?? listingConditionOptions[2].value,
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
        </div>
      </section>

      <section className="post-section">
        <div className="post-section-top">
          <div>
            <p className="eyebrow eyebrow-muted">Photos</p>
            <h2 className="post-section-title">Add visual proof</h2>
          </div>
          <p className="field-help post-section-copy">
            Clean, bright photos get more messages. Add up to 3.
          </p>
        </div>

        <div className={fieldGroup}>
          <input
            id="images"
            name="images"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            ref={imagesRef}
            onChange={(event) => {
              updateSelectedFiles(
                Array.from(event.target.files ?? []).slice(0, 3),
              );
            }}
            className="sr-only"
          />
          <div className="photo-grid">
            {Array.from({ length: 3 }).map((_, index) => {
              const previewUrl = previewUrls[index];
              const file = selectedFiles[index];

              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => imagesRef.current?.click()}
                  className="photo-slot"
                >
                  {previewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={previewUrl}
                      alt={file?.name ?? `Selected upload ${index + 1}`}
                      className="photo-preview"
                    />
                  ) : (
                    <>
                      <span className="photo-plus">+</span>
                      <span className="photo-label">
                        Add photo
                      </span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
          {selectedFiles.length > 0 ? (
            <p className="field-help">
              Selected: {selectedFiles.map((file) => file.name).join(", ")}
            </p>
          ) : null}
        </div>
      </section>

      {state.error ? <p className="field-error">{state.error}</p> : null}

      <div className="post-actions">
        <button
          type="submit"
          disabled={isPending}
          className={disabledPrimaryButton}
        >
          {isPending ? "Publishing..." : "Publish listing"}
        </button>
        <Link href="/dashboard" className="button-secondary">
          Cancel
        </Link>
      </div>
    </form>
  );
}
