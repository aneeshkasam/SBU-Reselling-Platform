"use client";

import { useState } from "react";

import { ReportListingForm } from "./report-listing-form";

type ReportListingModalButtonProps = {
  listingId: string;
};

export function ReportListingModalButton({
  listingId,
}: ReportListingModalButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="button-secondary listing-report-fab"
      >
        Report listing
      </button>

      {isOpen ? (
        <div
          className="listing-report-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Report listing"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="report-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="report-modal-top">
              <div>
                <p className="eyebrow">Moderation</p>
                <h2 className="report-title">Report this listing</h2>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="button-secondary report-close"
              >
                Close
              </button>
            </div>

            <p className="note-text">
              Send the listing to moderation if something looks unsafe,
              misleading, or fraudulent.
            </p>

            <ReportListingForm listingId={listingId} />
          </div>
        </div>
      ) : null}
    </>
  );
}
