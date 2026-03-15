"use client";

import Image from "next/image";
import { useState } from "react";

type ListingImageGalleryProps = {
  title: string;
  images: Array<{
    id: string;
    url: string;
    altText: string | null;
  }>;
};

export function ListingImageGallery({
  title,
  images,
}: ListingImageGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  if (images.length === 0) {
    return (
      <div className="empty-state flex h-64 items-center justify-center text-sm text-stone-500">
        No images uploaded for this listing yet.
      </div>
    );
  }

  const selectedImage =
    selectedIndex !== null ? images[selectedIndex] : null;

  return (
    <>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {images.map((image, index) => (
          <button
            key={image.id}
            type="button"
            onClick={() => setSelectedIndex(index)}
            className="image-frame group h-64 text-left"
          >
            <Image
              src={image.url}
              alt={image.altText ?? title}
              fill
              className="object-cover transition duration-300 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-80" />
            <span className="absolute bottom-4 left-4 rounded-full border border-white/15 bg-black/45 px-3 py-1 text-xs uppercase tracking-[0.2em] text-white">
              Open image
            </span>
          </button>
        ))}
      </div>

      {selectedImage ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(8,1,3,0.92)] px-4 py-8 backdrop-blur"
          role="dialog"
          aria-modal="true"
          aria-label="Listing image viewer"
          onClick={() => setSelectedIndex(null)}
        >
          <div
            className="relative flex w-full max-w-6xl flex-col gap-4"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4">
              <p className="eyebrow eyebrow-muted text-sm">
                {selectedImage.altText ?? title}
              </p>
              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                className="button-secondary"
              >
                Close
              </button>
            </div>

            <div className="image-frame h-[70vh] rounded-[1.75rem]">
              <Image
                src={selectedImage.url}
                alt={selectedImage.altText ?? title}
                fill
                className="object-contain"
                priority
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
