/**
 * Central placeholder config.
 * TODO(owner): every value marked TBC must be confirmed by Rana Japan
 * International before launch. Nothing here is a real business fact yet.
 */

/** Digits only, so "+256 7XX …" / "00256…" style values still make a valid wa.me link. */
function normaliseWhatsapp(raw: string): string {
  const digits = raw.replace(/\D/g, "").replace(/^00/, "");
  // E.164 numbers are 7–15 digits; anything else is treated as "not configured"
  // rather than linking to a wrong/fake number.
  return digits.length >= 7 && digits.length <= 15 ? digits : "";
}

export const site = {
  name: "Rana Japan International",
  tagline: "Japanese cars, imported for Uganda",
  // TODO: set NEXT_PUBLIC_SITE_URL to the real domain in production.
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://rana-japan-international.example").replace(/\/+$/, ""),
  /**
   * Search engines stay blocked until the owner confirms real details and
   * stock. Set NEXT_PUBLIC_SITE_INDEXABLE=true only at real launch.
   */
  indexable: process.env.NEXT_PUBLIC_SITE_INDEXABLE === "true",
  whatsapp: {
    // TODO(owner): confirm the real WhatsApp Business number (digits, intl format).
    number: normaliseWhatsapp(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? ""),
    label: "WhatsApp — number to confirm",
  },
  contact: {
    phone: "Phone: to confirm",
    email: "Email: to confirm",
    location: "Showroom / yard location in Uganda: to confirm",
    hours: "Opening hours: to confirm",
  },
} as const;

export const whatsappConfigured = site.whatsapp.number.length > 0;

/** Real wa.me link only once a valid number is configured; otherwise route to contact. */
export function whatsappHref(message?: string): string {
  if (!whatsappConfigured) return "/#contact";
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${site.whatsapp.number}${text}`;
}

export const SAMPLE_LABEL = "Sample inventory — demo";
export const SAMPLE_PRICE_NOTE = "Sample price — demo only, not a quote";
