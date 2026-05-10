export type StatusKey =
  | "draft"
  | "submitted"
  | "under_review"
  | "document_needed"
  | "approved"
  | "rejected";

export const STATUS_BADGE: Record<string, { cls: string; label: string }> = {
  draft:           { cls: "bg-slate-100 text-slate-700",   label: "Draft" },
  submitted:       { cls: "bg-blue-50 text-blue-700",      label: "Submitted" },
  under_review:    { cls: "bg-orange-50 text-orange-700",  label: "Under Review" },
  document_needed: { cls: "bg-amber-50 text-amber-700",    label: "Documents Needed" },
  approved:        { cls: "bg-emerald-50 text-emerald-700", label: "Approved ✓" },
  rejected:        { cls: "bg-red-50 text-red-700",        label: "Rejected ✗" },
};

export function statusLabel(s: string) {
  return STATUS_BADGE[s]?.label ?? s.replace(/_/g, " ");
}

export const STAGES = [
  { key: "submitted",    label: "Submitted",    desc: "Application received" },
  { key: "under_review", label: "Under Review", desc: "Documents being verified" },
  { key: "approved",     label: "Decision",     desc: "Final approval / rejection" },
] as const;

export const STAGE_ORDER: Record<string, number> = {
  draft: 0,
  submitted: 1,
  under_review: 2,
  document_needed: 2,
  approved: 3,
  rejected: 3,
};