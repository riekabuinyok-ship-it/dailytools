/**
 * AdSense publisher identifier helpers.
 *
 * The same publisher can be written as `ca-pub-1234567890123456` (the form the AdSense script
 * requires) or `pub-1234567890123456` (the form used in ads.txt). Both are accepted here so a
 * slightly different environment value can never silently disable ads or corrupt ads.txt.
 */

const PUBLISHER_DIGITS = /^\d{6,20}$/;

/** Returns the numeric publisher id, or an empty string when the value is unusable. */
export function normalizePublisherId(raw: string | null | undefined): string {
  const digits = (raw ?? "").trim().replace(/^ca-/i, "").replace(/^pub-/i, "").replace(/[^0-9]/g, "");
  return PUBLISHER_DIGITS.test(digits) ? digits : "";
}

/** Value for the AdSense script `client` parameter and `data-ad-client` (always ca-pub-…). */
export function adsenseClientId(raw: string | null | undefined): string {
  const digits = normalizePublisherId(raw);
  return digits ? `ca-pub-${digits}` : "";
}

/** Exact ads.txt record for this publisher. */
export function adsenseTxtLine(raw: string | null | undefined): string {
  const digits = normalizePublisherId(raw);
  return digits ? `google.com, pub-${digits}, DIRECT, f08c47fec0942fa0` : "";
}
