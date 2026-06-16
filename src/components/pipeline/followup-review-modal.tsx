"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Linkedin, ExternalLink, ChevronDown, ChevronRight, CornerUpLeft } from "lucide-react";
import {
  type FollowUpRow,
  followUpStatus,
  resolveFollowUpContent,
  resolveOriginalEmail,
} from "./followup-types";

interface FollowUpReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  followUp: FollowUpRow | null;
  /** PATCH /api/followups/[id] with editedSubject/editedBody (no approve). */
  onSave: (id: string, subject: string, body: string) => Promise<void>;
  /** PATCH /api/followups/[id] with approve:true. */
  onApprove: (id: string, subject: string, body: string) => Promise<void>;
  /** POST /api/followups/[id]/send (email channel). */
  onSend?: (id: string, recipientEmail: string, senderEmail: string) => Promise<void>;
  /** POST /api/followups/[id]/mark-sent (LinkedIn channel, manual paste). */
  onMarkLinkedInSent?: (id: string) => Promise<void>;
}

interface SettingsResponse {
  settings: { senderEmail: string | null; senderName: string | null; signature: string | null };
  userEmail: string | null;
  envFallback: { senderEmail: string | null };
}

export function FollowUpReviewModal({
  isOpen,
  onClose,
  followUp,
  onSave,
  onApprove,
  onSend,
  onMarkLinkedInSent,
}: FollowUpReviewModalProps) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [showOriginal, setShowOriginal] = useState(true);

  const status = followUp ? followUpStatus(followUp) : "draft";
  const isApproved = status === "approved";
  const isSent = status === "sent";
  const isLinkedIn = (followUp?.channel || "email") === "linkedin";

  const { data: settingsData } = useQuery<SettingsResponse>({
    queryKey: ["settings"],
    queryFn: async () => {
      const res = await fetch("/api/settings");
      if (!res.ok) throw new Error("Failed to fetch settings");
      return res.json();
    },
    enabled: isOpen,
  });

  const signatureHtml = settingsData?.settings?.signature || "";
  const defaultSenderEmail =
    settingsData?.settings?.senderEmail ||
    settingsData?.userEmail ||
    settingsData?.envFallback?.senderEmail ||
    "";

  useEffect(() => {
    if (isOpen && isApproved && defaultSenderEmail && !senderEmail) {
      setSenderEmail(defaultSenderEmail);
    }
  }, [isOpen, isApproved, defaultSenderEmail, senderEmail]);

  useEffect(() => {
    if (followUp) {
      const { subject: s, body: b } = resolveFollowUpContent(followUp);
      setSubject(s);
      setBody(b);
      setHasChanges(false);
      setRecipientEmail(followUp.company.targetContactEmail || "");
      setShowOriginal(true);
    }
  }, [followUp]);

  useEffect(() => {
    if (!isOpen) setSenderEmail("");
  }, [isOpen]);

  useEffect(() => {
    if (followUp) {
      const { subject: os, body: ob } = resolveFollowUpContent(followUp);
      const originalRecipient = followUp.company.targetContactEmail || "";
      const contentChanged = subject !== os || body !== ob;
      const recipientChanged = isApproved && recipientEmail !== originalRecipient;
      setHasChanges(contentChanged || recipientChanged);
    }
  }, [subject, body, recipientEmail, followUp, isApproved]);

  if (!followUp) return null;

  const c = followUp.company;
  const original = c.email ? resolveOriginalEmail(c.email) : null;
  const isValidRecipientEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail);
  const isValidSenderEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail);
  const wordCount = body.split(/\s+/).filter(Boolean).length;
  const charCount = body.length;
  const isAnyLoading = isSaving || isApproving || isSending;

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(followUp.id, subject, body);
    } finally {
      setIsSaving(false);
    }
  };
  const handleApprove = async () => {
    setIsApproving(true);
    try {
      await onApprove(followUp.id, subject, body);
      onClose();
    } finally {
      setIsApproving(false);
    }
  };
  const handleSend = async () => {
    if (!onSend || !recipientEmail || !senderEmail) return;
    setIsSending(true);
    try {
      await onSend(followUp.id, recipientEmail, senderEmail);
      onClose();
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] h-[90vh] flex flex-col overflow-hidden">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle>
                {isSent
                  ? isLinkedIn ? "Sent LinkedIn follow-up" : "Sent follow-up"
                  : isLinkedIn ? "Review LinkedIn follow-up" : "Review follow-up"}
              </DialogTitle>
              <DialogDescription className="font-mono text-[12px] text-[var(--color-fg-muted)] mt-1">
                {c.name} <span className="text-[var(--color-fg-subtle)]">·</span> {c.domain}
              </DialogDescription>
            </div>
            {hasChanges && !isSent && (
              <span className="font-mono text-[10.5px] uppercase tracking-[0.10em] text-[var(--color-accent)]">
                Unsaved
              </span>
            )}
          </div>
        </DialogHeader>

        <div className="border-t border-[var(--color-line)] my-4" />

        <ScrollArea className="flex-1 min-h-0 pr-4">
          <div className="space-y-7">
            {/* ORIGINAL EMAIL — the thread this follow-up replies to (read-only) */}
            {original && (
              <div className="rounded-md border border-[var(--color-line)] bg-[var(--color-panel)]">
                <button
                  type="button"
                  onClick={() => setShowOriginal((v) => !v)}
                  className="w-full flex items-center justify-between px-3 py-2 font-mono text-[10.5px] uppercase tracking-[0.10em] text-[var(--color-fg-subtle)]"
                >
                  <span className="flex items-center gap-1.5">
                    <CornerUpLeft className="h-3 w-3" />
                    Original email
                    {c.email?.sentAt && (
                      <span className="text-[var(--color-fg-muted)] normal-case tracking-normal">
                        · sent {new Date(c.email.sentAt).toLocaleDateString()}
                      </span>
                    )}
                  </span>
                  {showOriginal ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                </button>
                {showOriginal && (
                  <div className="px-3 pb-3 space-y-2 border-t border-[var(--color-line)]">
                    {!isLinkedIn && original.subject && (
                      <div className="pt-2 text-[12px] text-[var(--color-fg-muted)]">
                        <span className="text-[var(--color-fg-subtle)]">Subject: </span>
                        {original.subject}
                      </div>
                    )}
                    <div className="font-mono text-[12px] leading-[1.6] text-[var(--color-fg-muted)] whitespace-pre-wrap pt-1">
                      {original.body}
                    </div>
                  </div>
                )}
              </div>
            )}

            {isLinkedIn && (
              <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.10em] text-[var(--color-accent)]">
                <Linkedin className="h-3 w-3" />
                LinkedIn follow-up — sent manually from your account
              </div>
            )}

            {/* Recipient block (draft + LinkedIn-approved); email-approved has the richer From/To below */}
            {!isApproved && !isSent && (
              <div className="space-y-2">
                <Label>{isLinkedIn ? "LinkedIn profile" : "Recipient"}</Label>
                {(c.targetContactFirstName || c.targetContactTitle) && (
                  <div className="text-[12px] text-[var(--color-fg-muted)]">
                    {c.targetContactFirstName} {c.targetContactLastName}
                    {c.targetContactTitle && (
                      <span className="text-[var(--color-fg-subtle)]"> · {c.targetContactTitle}</span>
                    )}
                  </div>
                )}
                {isLinkedIn ? (
                  c.targetContactLinkedinUrl ? (
                    <a
                      href={c.targetContactLinkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono text-[12px] text-[var(--color-accent)] hover:underline break-all"
                    >
                      {c.targetContactLinkedinUrl}
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  ) : (
                    <p className="font-mono text-[12px] text-[var(--color-status-error)]">
                      No LinkedIn URL on file for this contact.
                    </p>
                  )
                ) : (
                  <div className="font-mono text-[12px] text-[var(--color-fg-muted)] break-all">
                    {c.targetContactEmail || "—"}
                  </div>
                )}
              </div>
            )}

            {isApproved && !isLinkedIn && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="fu-sender">From</Label>
                  <Input
                    id="fu-sender"
                    type="email"
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder={defaultSenderEmail || "you@yourdomain.com"}
                    className="font-mono text-[13px]"
                  />
                  {!isValidSenderEmail && senderEmail && (
                    <p className="text-[12px] text-[var(--color-status-error)]">Enter a valid email address.</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fu-recipient">To</Label>
                  {c.targetContactFirstName && (
                    <div className="text-[12px] text-[var(--color-fg-muted)]">
                      {c.targetContactFirstName} {c.targetContactLastName}
                      {c.targetContactTitle && (
                        <span className="text-[var(--color-fg-subtle)]"> · {c.targetContactTitle}</span>
                      )}
                    </div>
                  )}
                  <Input
                    id="fu-recipient"
                    type="email"
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                    placeholder="contact@example.com"
                    className="font-mono text-[13px]"
                  />
                  {!isValidRecipientEmail && recipientEmail && (
                    <p className="text-[12px] text-[var(--color-status-error)]">Enter a valid email address.</p>
                  )}
                </div>
              </>
            )}

            {isApproved && isLinkedIn && (
              <div className="space-y-2">
                <Label>Recipient</Label>
                {c.targetContactFirstName && (
                  <div className="text-[12px] text-[var(--color-fg-muted)]">
                    {c.targetContactFirstName} {c.targetContactLastName}
                    {c.targetContactTitle && (
                      <span className="text-[var(--color-fg-subtle)]"> · {c.targetContactTitle}</span>
                    )}
                  </div>
                )}
                {c.targetContactLinkedinUrl ? (
                  <a
                    href={c.targetContactLinkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-[12px] text-[var(--color-accent)] hover:underline truncate"
                  >
                    {c.targetContactLinkedinUrl}
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                ) : (
                  <p className="font-mono text-[12px] text-[var(--color-status-error)]">
                    No LinkedIn URL on file for this contact.
                  </p>
                )}
              </div>
            )}

            {isSent && (
              <div className="space-y-2">
                <Label>{isLinkedIn ? "LinkedIn profile" : "To"}</Label>
                <div className="font-mono text-[13px] text-[var(--color-fg)] rounded-md border border-[var(--color-line)] bg-[var(--color-panel)] px-3 py-2 break-all">
                  {isLinkedIn
                    ? c.targetContactLinkedinUrl || "—"
                    : followUp.sentTo || c.targetContactEmail || "—"}
                </div>
              </div>
            )}

            {/* Follow-up subject (email only) */}
            {!isLinkedIn && (
              <div className="space-y-2">
                <Label htmlFor="fu-subject">Subject</Label>
                {isSent ? (
                  <div className="text-[15px] text-[var(--color-fg)] rounded-md border border-[var(--color-line)] bg-[var(--color-panel)] px-3 py-2">
                    {subject}
                  </div>
                ) : (
                  <Input
                    id="fu-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Re: original subject"
                    className="text-[15px]"
                  />
                )}
              </div>
            )}

            {/* Follow-up body */}
            <div className="space-y-2">
              <Label htmlFor="fu-body">{isLinkedIn ? "Message" : "Follow-up"}</Label>
              {isSent ? (
                <div className="min-h-[240px] font-mono text-[13px] leading-[1.6] text-[var(--color-fg)] rounded-md border border-[var(--color-line)] bg-[var(--color-panel)] px-3 py-3 whitespace-pre-wrap">
                  {body}
                </div>
              ) : (
                <>
                  <Textarea
                    id="fu-body"
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder={isLinkedIn ? "LinkedIn follow-up" : "Follow-up body"}
                    className="min-h-[240px] font-mono text-[13px] leading-[1.6]"
                  />
                  <div className="flex justify-between font-mono text-[11px] text-[var(--color-fg-muted)] tabular-nums">
                    <span>
                      {wordCount} words <span className="text-[var(--color-fg-subtle)]">·</span> {charCount} chars
                    </span>
                    <span>Short and detailed — target 50–90 words</span>
                  </div>
                </>
              )}
            </div>

            {!isLinkedIn && signatureHtml ? (
              <div className="space-y-2">
                <Label>Signature</Label>
                <div className="border border-[var(--color-line)] rounded-md overflow-hidden">
                  <div className="px-3 py-1.5 bg-[var(--color-panel)] border-b border-[var(--color-line)] font-mono text-[10.5px] uppercase tracking-[0.10em] text-[var(--color-fg-subtle)] flex items-center justify-between">
                    <span>Appended on send · read-only</span>
                    <span className="text-[var(--color-fg-muted)] normal-case tracking-normal">Edit in Settings</span>
                  </div>
                  <div className="bg-white p-4 select-text" style={{ color: "#000000" }}>
                    <div
                      className="max-w-none"
                      style={{ color: "#000000" }}
                      dangerouslySetInnerHTML={{ __html: signatureHtml }}
                    />
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </ScrollArea>

        <div className="border-t border-[var(--color-line)] my-4" />

        <DialogFooter className="flex-shrink-0">
          {isSent ? (
            <div className="flex justify-end w-full">
              <Button variant="outline" onClick={onClose}>Close</Button>
            </div>
          ) : (
            <div className="flex items-center justify-between w-full">
              <Button variant="outline" onClick={onClose} disabled={isAnyLoading}>Cancel</Button>
              <div className="flex gap-2">
                {isApproved ? (
                  isLinkedIn ? (
                    <>
                      <Button variant="outline" onClick={handleSave} disabled={isAnyLoading || !hasChanges}>
                        {isSaving && <Loader2 className="h-3 w-3 animate-spin" />}
                        Save
                      </Button>
                      <Button
                        onClick={async () => {
                          if (hasChanges) await onSave(followUp.id, subject, body);
                          if (onMarkLinkedInSent) {
                            setIsSending(true);
                            try {
                              await onMarkLinkedInSent(followUp.id);
                              onClose();
                            } finally {
                              setIsSending(false);
                            }
                          }
                        }}
                        disabled={isAnyLoading || !body.trim() || !c.targetContactLinkedinUrl}
                      >
                        {isSending && <Loader2 className="h-3 w-3 animate-spin" />}
                        Open LinkedIn & mark sent
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button variant="outline" onClick={handleSave} disabled={isAnyLoading || !hasChanges}>
                        {isSaving && <Loader2 className="h-3 w-3 animate-spin" />}
                        Save
                      </Button>
                      <Button
                        onClick={handleSend}
                        disabled={
                          isAnyLoading || !subject.trim() || !body.trim() ||
                          !isValidRecipientEmail || !isValidSenderEmail
                        }
                      >
                        {isSending && <Loader2 className="h-3 w-3 animate-spin" />}
                        Send
                      </Button>
                    </>
                  )
                ) : (
                  <>
                    <Button variant="outline" onClick={handleSave} disabled={isAnyLoading || !hasChanges}>
                      {isSaving && <Loader2 className="h-3 w-3 animate-spin" />}
                      Save draft
                    </Button>
                    <Button
                      onClick={handleApprove}
                      disabled={isAnyLoading || (!isLinkedIn && !subject.trim()) || !body.trim()}
                    >
                      {isApproving && <Loader2 className="h-3 w-3 animate-spin" />}
                      Approve
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
