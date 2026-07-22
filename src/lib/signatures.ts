// NOT WIRED INTO SENDING. The live signature is User.signature (edited in
// Settings, stored per account in the DB) and the send path attaches it
// verbatim. This module used to override that at send time, which silently
// discarded whatever the account had saved — Settings showed one signature and
// recipients got another. Do NOT reconnect it to email-sender.ts / smtp.cjs.
// Kept only as a reference for the localized (en|tr) markup, and note it
// hardcodes one person's name/phone, so it is not safe as a multi-tenant
// fallback.
//
// Localized HTML email signatures. Kept in sync with
// automation/lib/signatures.cjs. Only the language varies (en|tr): translated
// title/role/location and a website link to rehoz.com (Turkish gets
// rehoz.com/tr).
// German was retired (June 2026) — DACH recipients get the English signature;
// any stale 'de' on an old row coerces to 'en'.
//
// Deliverability note: plain text + inline styles only — NO images, NO tracking
// pixel, NO marketing sentence, NO booking link (a calendar link is one of the
// most spam/phishing-flagged link types). The muted meta line carries
// credibility + a real location + phone (legitimacy signals).

export type SignatureLang = "en" | "tr";

const LINKEDIN = "https://www.linkedin.com/in/egehakankar";
const SITE_BASE = "https://rehoz.com";
const PHONE = "+90 507 738 52 77";
const NAME = "Ege Hakan Karaağaç";
const NAVY = "#0D1B33";
const ORANGE = "#EC8A36";
const BODY_INK = "#1F2937";
const META_INK = "#6B7280";

const COPY: Record<SignatureLang, { title: string; role: string; location: string; linkedin: string }> = {
  en: {
    title: "Founder",
    role: "AI engineering",
    location: "Istanbul",
    linkedin: "LinkedIn",
  },
  tr: {
    title: "Kurucu",
    role: "Yapay zeka mühendisliği",
    location: "İstanbul",
    linkedin: "LinkedIn",
  },
};

export function normSignatureLang(lang?: string | null): SignatureLang {
  return lang === "tr" ? "tr" : "en";
}

export function signatureHtml(lang?: string | null): string {
  const l = normSignatureLang(lang);
  const c = COPY[l];
  const url = l === "tr" ? `${SITE_BASE}/tr` : SITE_BASE;
  const display = l === "tr" ? "rehoz.com/tr" : "rehoz.com";
  return (
    `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:13px;line-height:1.5;color:${BODY_INK};">` +
    // The logo dot is a real glyph, not an empty span with a background: dark-mode
    // engines (Spark, etc.) neutralize background colors, which erased the dot and
    // rendered the wordmark as "Rehz". A colored character always draws, and also
    // survives the plain-text conversion.
    `<div style="font-size:15px;font-weight:800;color:${NAVY};letter-spacing:-0.01em;">Reh<span style="color:${ORANGE};font-size:0.8em;">●</span>z</div>` +
    `<div style="margin-top:6px;"><strong style="color:${NAVY};font-weight:700;">${NAME}</strong> &middot; ${c.title}</div>` +
    `<div style="color:${BODY_INK};">${c.role}</div>` +
    `<div style="color:${META_INK};font-size:12px;">${c.location} &middot; ${PHONE}</div>` +
    `<div style="margin-top:8px;">` +
    `<a href="${url}" style="color:${NAVY};text-decoration:underline;">${display}</a> &middot; ` +
    `<a href="${LINKEDIN}" style="color:${NAVY};text-decoration:underline;">${c.linkedin}</a>` +
    `</div></div>`
  );
}
