// Localized HTML email signatures (app send path). Kept in sync with
// automation/lib/signatures.cjs. The signature is identical across accounts;
// only the language varies, by the email's language (en|tr): translated role +
// link labels and a website link to the Rehoz site rehoz.com (Turkish recipients
// get rehoz.com/tr). The site was rebranded from egehakankaraagac.com to
// rehoz.com (June 2026). Applied at send time in place of the static
// User.signature so a mixed-language account signs each mail correctly.
// German was retired (June 2026) — DACH recipients get the English signature;
// any stale 'de' on an old row coerces to 'en'.
//
// Deliverability note: plain text + inline styles only — NO images, NO tracking
// pixel, NO marketing sentence (a promotional tagline with metric claims is a
// common spam trigger). At most two links on a first touch (site + LinkedIn); the
// booking link only returns on follow-ups. The muted `meta` line carries
// credibility + a real location (a legitimacy signal).

export type SignatureLang = "en" | "tr";

const LINKEDIN = "https://www.linkedin.com/in/egehakankar";
const CAL = "https://cal.com/ege-hakan-karaagac-s7l6lv/30min";
const SITE_BASE = "https://rehoz.com";

const COPY: Record<SignatureLang, { role: string; meta: string; linkedin: string; book: string }> = {
  en: {
    role: "Founder, Rehoz &middot; AI engineering",
    meta: "Ex-Amazon &middot; Ex-Accenture &middot; Istanbul",
    linkedin: "LinkedIn",
    book: "Book a 30-min call",
  },
  tr: {
    role: "Kurucu, Rehoz &middot; Yapay zeka mühendisliği",
    meta: "İstanbul",
    linkedin: "LinkedIn",
    book: "30 dakikalık görüşme ayarlayın",
  },
};

export function normSignatureLang(lang?: string | null): SignatureLang {
  return lang === "tr" ? "tr" : "en";
}

export function signatureHtml(lang?: string | null, firstTouch = false): string {
  const l = normSignatureLang(lang);
  const c = COPY[l];
  const url = l === "tr" ? `${SITE_BASE}/tr` : SITE_BASE;
  const display = l === "tr" ? "rehoz.com/tr" : "rehoz.com";
  // First-touch cold emails omit the cal.com booking link. A calendar link in a
  // cold send suppresses replies and is the most spam/phishing-flagged link type,
  // and the body already carries the report link. The booking link returns on
  // follow-ups (which thread, so firstTouch is false there), after a positive reply.
  const calLink = firstTouch
    ? ""
    : ` &middot; <a href="${CAL}" style="color:#111111;text-decoration:underline;">${c.book}</a>`;
  return (
    `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:13px;line-height:1.45;color:#1a1a1a;">` +
    `<div style="margin:0;"><strong style="color:#111111;font-weight:600;">Ege Hakan Karaagac</strong></div>` +
    `<div style="margin:1px 0 0 0;color:#111111;">${c.role}</div>` +
    `<div style="margin:2px 0 0 0;color:#6b7280;font-size:12px;">${c.meta}</div>` +
    `<div style="margin:9px 0 0 0;color:#111111;">` +
    `<a href="${url}" style="color:#111111;text-decoration:underline;">${display}</a> &middot; ` +
    `<a href="${LINKEDIN}" style="color:#111111;text-decoration:underline;">${c.linkedin}</a>` +
    calLink +
    `</div>\n</div>`
  );
}
