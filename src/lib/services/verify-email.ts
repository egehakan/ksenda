// Recipient email DELIVERABILITY check via MillionVerifier.
//
// Apollo's pattern-guessed addresses aren't SMTP-verified and hard-bounce
// (550 "No such user here"). MillionVerifier does a real-time mailbox check so
// we never draft (and therefore never send) to a dead address.
//
// Policy (kept in sync with automation/lib/verify-email.cjs):
//   result = ok                  -> valid   (pass)
//   result = invalid | disposable -> invalid (BLOCK: skip drafting)
//   result = catch_all | unknown -> risky   (pass; can't be proven dead)
//
// Graceful degradation: if MILLION_VERIFIER_API_KEY is unset, or the API
// errors / times out, this is a no-op (skipped:true, blocked:false). A
// verifier outage must never halt generation.

export type EmailDeliverable = "valid" | "risky" | "invalid" | "unknown";

export interface RecipientVerdict {
  result: string; // raw MillionVerifier result, or "" when skipped
  deliverable: EmailDeliverable;
  blocked: boolean; // true => do not draft/send
  skipped: boolean; // true => no key / API error (no-op)
}

function noop(result = ""): RecipientVerdict {
  return { result, deliverable: "unknown", blocked: false, skipped: true };
}

// App-side kill switch. MillionVerifier is currently DISABLED in the app and
// only runs in the automation suite. To re-enable here, set
// APP_EMAIL_VERIFY_ENABLED=true in the environment. All call sites stay wired;
// while disabled this helper is a pure no-op (never blocks).
const APP_VERIFY_ENABLED = process.env.APP_EMAIL_VERIFY_ENABLED === "true";

export async function verifyRecipientEmail(
  email: string
): Promise<RecipientVerdict> {
  if (!APP_VERIFY_ENABLED) return noop();

  const key = process.env.MILLION_VERIFIER_API_KEY;
  if (!key || !email) return noop();

  try {
    const url =
      `https://api.millionverifier.com/api/v3/?api=${key}` +
      `&email=${encodeURIComponent(email)}&timeout=12`;
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return noop();

    const data = (await res.json()) as { result?: string };
    const result = (data.result || "").toLowerCase();

    if (result === "ok") {
      return { result, deliverable: "valid", blocked: false, skipped: false };
    }
    if (result === "invalid" || result === "disposable") {
      return { result, deliverable: "invalid", blocked: true, skipped: false };
    }
    // catch_all | unknown | anything unexpected -> risky, let through
    return { result, deliverable: "risky", blocked: false, skipped: false };
  } catch {
    return noop();
  }
}
