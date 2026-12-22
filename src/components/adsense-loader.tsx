"use client";
import { useEffect, useState } from "react";
import Script from "next/script";
import { CONSENT_EVENT, hasAdsConsent } from "@/lib/analytics";
import { adsenseClientId } from "@/lib/adsense";

/**
 * Loads the Google AdSense script (Auto ads) only after the visitor has accepted.
 *
 * Nothing is requested before consent, and nothing is injected when the publisher ID is
 * missing or malformed. Withdrawing consent reloads the page, so the script stops loading.
 */
export function AdsenseLoader({ publisherId }: { publisherId: string }) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setEnabled(hasAdsConsent());
    const onChange = () => setEnabled(hasAdsConsent());
    window.addEventListener(CONSENT_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_EVENT, onChange);
  }, []);

  const client = adsenseClientId(publisherId);
  if (!client || !enabled) return null;

  return (
    <Script
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`}
      strategy="afterInteractive"
      crossOrigin="anonymous"
    />
  );
}
