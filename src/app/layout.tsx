import type { Metadata } from "next";
import { Instrument_Sans, Space_Grotesk, Space_Mono } from "next/font/google";
import "./globals.css";
import { Footer, Header } from "@/components/layout";
import { themeInitScript } from "@/lib/theme-script";
import { AdSlot, AdsenseScript } from "@/components/extras";
import { AnalyticsTracker, ConsentBanner } from "@/components/analytics-tracker";
import { getSiteContent } from "@/lib/content";
import { MATERIAL_ICONS_CSS } from "@/lib/icon-names";

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-space-grotesk" });
const instrumentSans = Instrument_Sans({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-instrument-sans" });
const spaceMono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-space-mono" });
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://dailytools.example";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getSiteContent();
  return {
    metadataBase: new URL(siteUrl),
    title: { default: c.siteTitle, template: "%s | DailyTools" },
    description: c.siteDescription,
    keywords: ["free online tools", "age calculator", "word unscrambler", "wheel of names", "unit converter", "name generator"],
    openGraph: { type: "website", siteName: "DailyTools", title: c.siteTitle, description: c.siteDescription, url: siteUrl },
    twitter: { card: "summary_large_image", title: c.siteTitle, description: c.siteDescription },
    icons: { icon: "/icon.svg", shortcut: "/icon.svg" },
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
      other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
    },
    robots: c.maintenance ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const c = await getSiteContent();
  const pub = c.adsense.publisher || process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID;
  const headerSlot = c.adsense.header || process.env.NEXT_PUBLIC_ADSENSE_SLOT_HEADER;
  const footerSlot = c.adsense.footer || process.env.NEXT_PUBLIC_ADSENSE_SLOT_FOOTER;
  return (
    <html lang="en" suppressHydrationWarning className={`${spaceGrotesk.variable} ${instrumentSans.variable} ${spaceMono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Material Symbols Outlined icon font — subset to the icons this site actually uses */}
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href={MATERIAL_ICONS_CSS} rel="stylesheet" />
        <AnalyticsTracker />
        {pub ? <script async src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${pub}`} crossOrigin="anonymous" /> : <AdsenseScript />}
      </head>
      <body className="min-h-screen bg-surface font-body text-on-surface antialiased selection:bg-secondary-container selection:text-on-secondary-container">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary">Skip to content</a>
        {c.maintenance && <p role="status" className="bg-tertiary-container px-4 py-2 text-center font-body text-label-lg text-on-tertiary-container">Scheduled maintenance is in progress. Tools may be temporarily unavailable.</p>}
        <Header tools={c.tools} />
        {headerSlot ? <div className="mx-auto max-w-7xl px-gutter-md lg:px-page-margin"><AdSlot placement="Header" slot={headerSlot} /></div> : null}
        <main id="main">{children}</main>
        <Footer tools={c.tools} contactEmail={c.contactEmail} />
        {footerSlot ? <div className="mx-auto max-w-7xl px-gutter-md pb-gutter-lg lg:px-page-margin"><AdSlot placement="Footer" slot={footerSlot} /></div> : null}
        <ConsentBanner />
      </body>
    </html>
  );
}
