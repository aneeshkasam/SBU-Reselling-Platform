import { ReportReason, ReportStatus } from "@/generated/prisma/enums";

export const reportReasonOptions = [
  { value: ReportReason.SPAM, label: "Spam" },
  { value: ReportReason.FRAUD, label: "Fraud" },
  { value: ReportReason.HARASSMENT, label: "Harassment" },
  { value: ReportReason.PROHIBITED_ITEM, label: "Prohibited item" },
  {
    value: ReportReason.MISLEADING_DESCRIPTION,
    label: "Misleading description",
  },
  { value: ReportReason.OTHER, label: "Other" },
] as const;

export const reportStatusLabel: Record<ReportStatus, string> = {
  [ReportStatus.OPEN]: "Open",
  [ReportStatus.REVIEWING]: "Reviewing",
  [ReportStatus.RESOLVED]: "Resolved",
  [ReportStatus.DISMISSED]: "Dismissed",
};

export const reportStatusOptions = [
  { value: ReportStatus.OPEN, label: "Open" },
  { value: ReportStatus.REVIEWING, label: "Reviewing" },
  { value: ReportStatus.RESOLVED, label: "Resolved" },
  { value: ReportStatus.DISMISSED, label: "Dismissed" },
] as const;
