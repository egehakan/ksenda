// Localized HTML email signatures (app send path). Kept in sync with
// automation/lib/signatures.cjs. The signature is identical across accounts;
// only the language varies, by the email's language (en|tr): translated title/
// role/location and a website link to the Rehoz site rehoz.com (Turkish
// recipients get rehoz.com/tr). Applied at send time in place of the static
// User.signature so a mixed-language account signs each mail correctly — this
// is the actual source of truth; the static Settings-page copy in User.signature
// is display-only and never read here.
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

// `firstTouch` is accepted for call-site compatibility (every caller passes
// `!threading`) but no longer changes the output — the booking link this used
// to gate was dropped from the signature entirely.
export function signatureHtml(lang?: string | null, _firstTouch = false): string {
  const l = normSignatureLang(lang);
  const c = COPY[l];
  const url = l === "tr" ? `${SITE_BASE}/tr` : SITE_BASE;
  const display = l === "tr" ? "rehoz.com/tr" : "rehoz.com";
  return (
    `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:13px;line-height:1.5;color:${BODY_INK};">` +
    `<div style="font-size:15px;font-weight:800;color:${NAVY};letter-spacing:-0.01em;">Reh<span style="display:inline-block;width:8px;height:8px;border-radius:8px;background-color:${ORANGE};margin:0 1px;"></span>z</div>` +
    `<div style="margin-top:6px;"><strong style="color:${NAVY};font-weight:700;">${NAME}</strong> &middot; ${c.title}</div>` +
    `<div style="color:${BODY_INK};">${c.role}</div>` +
    `<div style="color:${META_INK};font-size:12px;">${c.location} &middot; ${PHONE}</div>` +
    `<div style="margin-top:8px;">` +
    `<a href="${url}" style="color:${NAVY};text-decoration:underline;">${display}</a> &middot; ` +
    `<a href="${LINKEDIN}" style="color:${NAVY};text-decoration:underline;">${c.linkedin}</a>` +
    `</div></div>`
  );
}
