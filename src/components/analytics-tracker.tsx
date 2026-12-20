"use client";
import { useEffect, useState } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { CONSENT_EVENT, getConsent, hasAnalyticsConsent, trackPageView } from "@/lib/analytics";

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "";
const GA_VALID = /^G-[A-Z0-9]{4,}$/.test(GA_ID);

/** Loads GA4 only with a valid measurement id and analytics consent; tracks App Router page views once per navigation. */
export function AnalyticsTracker() {
  const pathname = usePathname();
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setEnabled(hasAnalyticsConsent());
    const onChange = () => setEnabled(hasAnalyticsConsent());
    window.addEventListener(CONSENT_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_EVENT, onChange);
  }, []);

  useEffect(() => { trackPageView(pathname); }, [pathname]);

  if (!GA_VALID || !enabled) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_ID}',{send_page_view:false});`}
      </Script>
    </>
  );
}

/** Cookie/consent banner with accept, reject and withdrawal support. */
export function ConsentBanner() {
  const [state, setState] = useState<"hidden" | "ask" | "manage">("hidden");
  useEffect(() => {
    const open = () => setState("manage");
    setState(getConsent() ? "hidden" : "ask");
    window.addEventListener("dt-open-consent", open);
    return () => window.removeEventListener("dt-open-consent", open);
  }, []);
  if (state === "hidden") return null;

  const decide = async (analytics: boolean) => {
    const { setConsent } = await import("@/lib/analytics");
    setConsent(analytics);
    setState("hidden");
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-outline-variant bg-surface-container-lowest p-gutter-md shadow-lg" role="dialog" aria-label="Privacy choices">
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-md lg:flex-row lg:items-center lg:justify-between">
        <p className="font-body text-body-sm text-on-surface-variant">
          What you type into a tool is processed in your browser and is never sent to us. We always record anonymous usage counts (for example how many times a tool was used) with no personal data, and detailed analytics plus advertising cookies run only with your consent.{" "}
          <a href="/privacy-policy" className="text-primary underline">Privacy Policy</a>
        </p>
        <div className="flex shrink-0 flex-wrap gap-gutter-sm">
          <button type="button" onClick={() => decide(false)} className="rounded-sm border border-outline-variant bg-surface-container-lowest px-gutter-md py-2 font-body text-label-lg text-on-surface transition-colors duration-state-change hover:border-primary hover:text-primary">
            {state === "manage" ? "Withdraw consent" : "Reject analytics"}
          </button>
          <button type="button" onClick={() => decide(true)} className="rounded-sm bg-primary px-gutter-md py-2 font-body text-label-lg text-on-primary transition-colors duration-state-change hover:bg-primary-container">
            Accept analytics
          </button>
        </div>
      </div>
    </div>
  );
}
