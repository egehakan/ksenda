import type { DotState } from "@/components/ui/status-dot";

/**
 * The shape GET /api/followups returns for one follow-up draft, including the
 * parent initial Email (the thread the follow-up replies to) so the review UI
 * can show the original message.
 */
export interface FollowUpRow {
  id: string;
  step: number;
  isFinal?: boolean | null;
  channel?: string | null;
  language?: string | null;
  subject?: string | null;
  body: string;
  editedSubject?: string | null;
  editedBody?: string | null;
  finalSubject?: string | null;
  finalBody?: string | null;
  approvedAt?: string | null;
  sentAt?: string | null;
  sentTo?: string | null;
  generatedAt?: string | null;
  company: {
    id: string;
    name: string;
    domain: string;
    website?: string | null;
    targetContactFirstName?: string | null;
    targetContactLastName?: string | null;
    targetContactEmail?: string | null;
    targetContactLinkedinUrl?: string | null;
    targetContactTitle?: string | null;
    clientStatus?: string | null;
    /** The original cold email this follow-up bumps. */
    email?: {
      id: string;
      channel?: string | null;
      subject?: string | null;
      editedSubject?: string | null;
      finalSubject?: string | null;
      body: string;
      editedBody?: string | null;
      finalBody?: string | null;
      sentAt?: string | null;
      language?: string | null;
    } | null;
  };
}

export type FollowUpStatus = "draft" | "approved" | "sent";

/** Derive the review status of a follow-up from its timestamps (mirrors the CLI's fuRow). */
export function followUpStatus(fu: {
  approvedAt?: string | null;
  sentAt?: string | null;
}): FollowUpStatus {
  if (fu.sentAt) return "sent";
  if (fu.approvedAt) return "approved";
  return "draft";
}

/** Map a follow-up status onto the shared pipeline StatusDot colours. */
export const FOLLOWUP_STATUS_DOT: Record<FollowUpStatus, DotState> = {
  draft: "pending_review",
  approved: "approved_to_send",
  sent: "sent",
};

export const FOLLOWUP_STATUS_LABEL: Record<FollowUpStatus, string> = {
  draft: "Review",
  approved: "Approved",
  sent: "Sent",
};

/** Most-authoritative subject/body of a follow-up (final > edited > raw). */
export function resolveFollowUpContent(fu: FollowUpRow): { subject: string; body: string } {
  const useFinal = !!(fu.approvedAt || fu.sentAt);
  const subject = useFinal
    ? fu.finalSubject || fu.editedSubject || fu.subject || ""
    : fu.editedSubject || fu.subject || "";
  const body = useFinal
    ? fu.finalBody || fu.editedBody || fu.body
    : fu.editedBody || fu.body;
  return { subject, body };
}

/** Most-authoritative subject/body of the ORIGINAL initial email. */
export function resolveOriginalEmail(
  email: NonNullable<FollowUpRow["company"]["email"]>
): { subject: string; body: string } {
  return {
    subject: email.finalSubject || email.editedSubject || email.subject || "",
    body: email.finalBody || email.editedBody || email.body || "",
  };
}
