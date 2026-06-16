"use client";

import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { StatusDot } from "@/components/ui/status-dot";
import { cn } from "@/lib/utils";
import { Loader2, Linkedin, CornerUpLeft } from "lucide-react";
import {
  type FollowUpRow,
  followUpStatus,
  FOLLOWUP_STATUS_DOT,
  FOLLOWUP_STATUS_LABEL,
} from "./followup-types";

interface FollowUpCardProps {
  followUp: FollowUpRow;
  onReview: (id: string) => void;
  onApprove: (id: string) => Promise<void>;
  onSend: (id: string) => void;
  onDelete?: (id: string) => Promise<void>;
  isSelected?: boolean;
  onSelect?: (id: string) => void;
}

/*
 * Dense list row for ONE follow-up draft. Deliberately mirrors CompanyCard so
 * the Follow-ups view reads identically to the initial-email pipeline: select,
 * status dot, company + contact, the destination, a status badge, and the
 * right next action for the row's derived state (draft -> approve, approved ->
 * send, sent -> open).
 */
export function FollowUpCard({
  followUp,
  onReview,
  onApprove,
  onSend,
  onDelete,
  isSelected = false,
  onSelect,
}: FollowUpCardProps) {
  const [busy, setBusy] = useState<string | null>(null);
  const run = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    try {
      await fn();
    } finally {
      setBusy(null);
    }
  };

  const c = followUp.company;
  const status = followUpStatus(followUp);
  const isLinkedIn = (followUp.channel || "email") === "linkedin";

  const contactName =
    [c.targetContactFirstName, c.targetContactLastName].filter(Boolean).join(" ").trim() ||
    c.targetContactFirstName ||
    "";

  const destination = (() => {
    if (status === "sent" && followUp.sentTo) return followUp.sentTo;
    return isLinkedIn ? c.targetContactLinkedinUrl || "" : c.targetContactEmail || "";
  })();

  return (
    <div
      className={cn(
        "group relative grid items-center gap-x-2 sm:gap-x-4",
        "grid-cols-[16px_8px_minmax(0,1fr)_auto]",
        "md:grid-cols-[16px_8px_minmax(0,1.4fr)_minmax(0,1fr)_auto]",
        "lg:grid-cols-[16px_8px_minmax(0,1.4fr)_minmax(0,1fr)_72px_minmax(140px,auto)]",
        "px-3 sm:px-5 py-3 border-b border-[var(--color-line)]",
        "transition-colors duration-150",
        "hover:bg-[var(--color-panel)]",
        isSelected && "bg-[var(--color-panel)]"
      )}
    >
      {/* Selection */}
      <div
        className={cn(
          "flex items-center transition-opacity duration-150",
          isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100 focus-within:opacity-100"
        )}
      >
        {onSelect && (
          <Checkbox
            checked={isSelected}
            onCheckedChange={() => onSelect(followUp.id)}
            onClick={(e) => e.stopPropagation()}
            aria-label={`Select follow-up for ${c.name}`}
          />
        )}
      </div>

      {/* Status dot — reuses the pipeline dot colours */}
      <StatusDot state={FOLLOWUP_STATUS_DOT[status]} />

      {/* Name + contact subline */}
      <div className="min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="truncate text-[14px] leading-tight font-medium text-[var(--color-fg)]">
            {c.name}
          </span>
          <span
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-mono text-[9.5px] uppercase tracking-[0.10em] text-[var(--color-fg-muted)] bg-[var(--color-line)]/40 shrink-0"
            title={`Follow-up${followUp.step ? ` (step ${followUp.step})` : ""}`}
          >
            <CornerUpLeft className="h-2.5 w-2.5" />
            Follow-up
          </span>
          {isLinkedIn && (
            <span
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-mono text-[9.5px] uppercase tracking-[0.10em] text-[var(--color-accent)] bg-[var(--color-accent)]/10 shrink-0"
              title="LinkedIn message"
            >
              <Linkedin className="h-2.5 w-2.5" />
              LI
            </span>
          )}
        </div>
        {contactName || c.targetContactTitle ? (
          <>
            {contactName && (
              <div className="mt-1 truncate text-[12px] leading-tight text-[var(--color-fg-muted)]">
                {contactName}
              </div>
            )}
            {c.targetContactTitle && (
              <div
                className={cn(
                  "truncate text-[11.5px] leading-tight text-[var(--color-fg-subtle)]",
                  contactName ? "mt-0.5" : "mt-1"
                )}
              >
                {c.targetContactTitle}
              </div>
            )}
          </>
        ) : (
          <div className="mt-1 truncate text-[12px] leading-tight text-[var(--color-fg-subtle)]">
            No contact on file
          </div>
        )}
      </div>

      {/* Destination */}
      <div className="min-w-0 hidden md:block">
        {destination ? (
          <div className="truncate font-mono text-[12px] text-[var(--color-fg-muted)] tracking-tight">
            {destination}
          </div>
        ) : (
          <span className="font-mono text-[12px] text-[var(--color-fg-subtle)]">—</span>
        )}
      </div>

      {/* Status badge — hidden for draft since the Review button already says it */}
      <div className="hidden lg:block text-right">
        {status !== "draft" && (
          <span className="font-mono text-[10.5px] uppercase tracking-[0.10em] text-[var(--color-fg-muted)]">
            {FOLLOWUP_STATUS_LABEL[status]}
          </span>
        )}
      </div>

      {/* Actions — same grammar as CompanyCard's RowActions */}
      <div className="flex items-center gap-1.5 justify-end">
        {status === "draft" && (
          <>
            <RowAction onClick={() => onReview(followUp.id)}>Review →</RowAction>
            <RowAction
              primary
              busy={busy === "approve"}
              onClick={() => run("approve", () => onApprove(followUp.id))}
            >
              Approve
            </RowAction>
            {onDelete && (
              <RowAction
                variant="ghost"
                busy={busy === "delete"}
                onClick={() => run("delete", () => onDelete(followUp.id))}
              >
                Discard
              </RowAction>
            )}
          </>
        )}
        {status === "approved" && (
          <>
            <RowAction variant="subtle" onClick={() => onReview(followUp.id)}>
              Review
            </RowAction>
            <RowAction primary onClick={() => onSend(followUp.id)}>
              {isLinkedIn ? "Open LinkedIn →" : "Send →"}
            </RowAction>
          </>
        )}
        {status === "sent" && (
          <RowAction variant="subtle" onClick={() => onReview(followUp.id)}>
            Open
          </RowAction>
        )}
      </div>
    </div>
  );
}

function RowAction({
  primary,
  busy,
  onClick,
  children,
  variant = "primary",
}: {
  primary?: boolean;
  busy?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  variant?: "primary" | "subtle" | "ghost";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className={cn(
        "inline-flex h-7 items-center gap-1.5 px-2.5",
        "font-mono text-[11px] uppercase tracking-[0.08em] leading-none",
        "transition-colors duration-150 focus-visible:outline-none",
        variant === "primary" && primary &&
          "text-[var(--color-accent-fg)] bg-[var(--color-accent)] hover:bg-[oklch(0.64_0.20_305)]",
        variant === "primary" && !primary &&
          "text-[var(--color-fg)] border border-[var(--color-line)] hover:border-[var(--color-line-strong)]",
        variant === "subtle" && "text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]",
        variant === "ghost" &&
          "text-[var(--color-fg-subtle)] opacity-0 group-hover:opacity-100 hover:text-[var(--color-fg)]",
        busy && "opacity-60 cursor-not-allowed"
      )}
    >
      {busy && <Loader2 className="h-3 w-3 animate-spin" />}
      {children}
    </button>
  );
}
