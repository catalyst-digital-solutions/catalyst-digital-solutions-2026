/**
 * Content checks for POST /api/contact.
 *
 * The public form has a dedicated Website URL field (`url`). A normal link
 * belongs there. http(s) links in the other free-text fields are rejected
 * before any email or Catalyst Signal side effect.
 *
 * North American numbers whose area code or exchange is 555 are rejected.
 * 555-0100 through 555-0199 are the fictional block; the exchange itself is
 * what showed up on the Nov 28 spam lead (202-555-1073).
 */

const HTTP_URL = /https?:\/\/[^\s<>"'`]+/i;

/** Fields a person fills in that are not the website box. */
const FREE_TEXT_KEYS = [
  "name",
  "email",
  "company",
  "challenge",
  "trade",
  "tradeOther",
  "revenue",
  "source",
  "sourceOther",
  "formName",
  "formId",
  "message",
] as const;

export const PROMO_URL_ERROR =
  "Remove web links from your name, company, and message. Put your site in the Website URL field.";

export const RESERVED_PHONE_ERROR = "Enter a reachable 10-digit U.S. phone number.";

function asText(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function visibleText(value: string): string {
  return value.replace(/[\u200B-\u200D\uFEFF]/g, "");
}

export function containsPromoUrl(value: unknown): boolean {
  return HTTP_URL.test(visibleText(asText(value)));
}

/** Ten-digit NANP form, or null when the value is not a 10-digit US number. */
export function nanpDigits(phone: unknown): string | null {
  const digits = asText(phone).replace(/\D/g, "");
  const normalized = digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
  return normalized.length === 10 ? normalized : null;
}

export function isReserved555(phone: unknown): boolean {
  const digits = nanpDigits(phone);
  if (!digits) return false;
  const npa = digits.slice(0, 3);
  const nxx = digits.slice(3, 6);
  return npa === "555" || nxx === "555";
}

export function contactAbuseError(body: object): string | null {
  const fields = body as Record<string, unknown>;
  if (isReserved555(fields.phone)) return RESERVED_PHONE_ERROR;
  for (const key of FREE_TEXT_KEYS) {
    if (containsPromoUrl(fields[key])) return PROMO_URL_ERROR;
  }
  return null;
}
