"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState } from "react";

import {
  listingCategoryOptions,
  listingConditionOptions,
  listingStatusOptions,
} from "@/lib/listings";
import { deleteListing, updateListing, type UpdateListingState } from "./actions";

type EditListingFormProps = {
  listing: {
    id: string;
    title: string;
    description: string;
    price: string;
    category: string;
    condition: string;
    status: string;
    imageUrls: string[];
  };
};

const initialState: UpdateListingState = { error: null };

export function EditListingForm({ listing }: EditListingFormProps) {
  const updateAction = updateListing.bind(null, listing.id);
  const deleteAction = deleteListing.bind(null, listing.id);
  const [state, formAction, isPending] = useActionState(
    updateAction,
    initialState,
  );

  return (
    <div className="space-y-8">
      <form action={formAction} className="space-y-5">
        <div className="space-y-2">
          <label className="field-label" htmlFor="title">
            Title
          </label>
          <input
            id="title"
            name="title"
            type="text"
            defaultValue={listing.title}
            required
            className="field-input"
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
              defaultValue={listing.price}
              required
              className="field-input"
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
              defaultValue={listing.category}
              required
              list="listing-category-options"
              className="field-input"
            />
            <datalist id="listing-category-options">
              {listingCategoryOptions.map((categoryOption) => (
                <option key={categoryOption} value={categoryOption} />
              ))}
            </datalist>
            <p className="field-help">
              Select a suggested category or keep a custom one that fits your
              listing better.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <label className="field-label" htmlFor="condition">
              Condition
            </label>
            <select
              id="condition"
              name="condition"
              defaultValue={listing.condition}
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
            <label className="field-label" htmlFor="status">
              Status
            </label>
            <select
              id="status"
              name="status"
              defaultValue={listing.status}
              className="field-select"
            >
              {listingStatusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="field-label" htmlFor="description">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            defaultValue={listing.description}
            required
            rows={7}
            className="field-textarea"
          />
        </div>

        <div className="space-y-2">
          <label className="field-label" htmlFor="images">
            Replace photos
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
            Uploading new photos replaces the current gallery.
          </p>
        </div>

        {listing.imageUrls.length > 0 ? (
          <div className="space-y-3">
            <p className="field-label">Current photos</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {listing.imageUrls.map((url) => (
                <div
                  key={url}
                  className="image-frame h-40 w-full"
                >
                  <Image
                    src={url}
                    alt="Current listing"
                    fill
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {state.error ? <p className="field-error">{state.error}</p> : null}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={isPending}
            className="button-primary disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isPending ? "Saving..." : "Save changes"}
          </button>
          <Link
            href="/dashboard"
            className="button-secondary"
          >
            Cancel
          </Link>
        </div>
      </form>

      <div className="section-panel border-[#f0b4ad]/20 bg-[rgba(72,12,18,0.72)] p-6">
        <p className="eyebrow">
          Danger zone
        </p>
        <p className="mt-3 max-w-xl text-sm leading-7 text-stone-300">
          Deleting a listing will also remove its conversations and message
          history because of the current cascade rules in Prisma.
        </p>
        <form action={deleteAction} className="mt-5">
          <button
            type="submit"
            className="button-secondary"
          >
            Delete listing
          </button>
        </form>
      </div>
    </div>
  );
}
