"use client";
import { useEffect, useState } from "react";
import Script from "next/script";
import { CONSENT_EVENT, hasAdsConsent } from "@/lib/analytics";

/** AdSense publisher IDs are public client identifiers of the form ca-pub-<digits>. */
const VALID_PUBLISHER = /^ca-pub-\d+$/;

/**
 * Loads the Google AdSense script (Auto ads) only after the visitor has accepted.
 *
 * Nothing is requested before consent, and nothing is injected for a malformed publisher ID.
 * Withdrawing consent reloads the page, so the script stops loading from that point on.
 */
export function AdsenseLoader({ publisherId }: { publisherId: string }) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setEnabled(hasAdsConsent());
    const onChange = () => setEnabled(hasAdsConsent());
    window.addEventListener(CONSENT_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_EVENT, onChange);
  }, []);

  if (!VALID_PUBLISHER.test(publisherId) || !enabled) return null;

  return (
    <Script
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${publisherId}`}
      strategy="afterInteractive"
      crossOrigin="anonymous"
    />
  );
}
