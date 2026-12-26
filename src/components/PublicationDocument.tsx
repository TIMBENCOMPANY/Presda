import type { Metadata } from "next";
import { Barlow_Condensed, Inter, Orbitron } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { AdSenseProvider } from "@/components/AdSenseProvider";
import { AnalyticsConsentProvider } from "@/components/AnalyticsConsentProvider";
import { getAdSenseAccountConfig } from "@/lib/adsenseAccountConfig";
import { discoveryRobots, organizationJsonLd } from "@/lib/seo";
import "@/app/globals.css";
import "@/app/arabic-typography.css";
import arabicCriticalFontCss from "@/lib/arabic-critical-font.generated.json";
import type { Locale } from "@/lib/i18n/routing";

const orbitron = Orbitron({
  subsets: ["latin"],
  variable: "--font-orbitron",
  display: "swap"
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap"
});

const articleDisplay = Barlow_Condensed({
  subsets: ["latin"],
  variable: "--font-article-display",
  weight: ["600", "700", "800"],
  display: "swap"
});

export const metadata: Metadata = {
  robots: discoveryRobots,
  metadataBase: new URL("https://presda.com"),
  title: {
    default: "PRESDA - Your Daily Press",
    template: "%s | PRESDA"
  },
  description:
    "PRESDA is a futuristic premium news platform covering AI, gaming, sport, business, world, paparazzi, and lifestyle stories.",
  openGraph: {
    title: "PRESDA - Your Daily Press",
    description:
      "A clean futuristic news magazine with real article text, premium visuals, and dark-first editorial design.",
    url: "https://presda.com",
    siteName: "PRESDA",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "PRESDA - Your Daily Press",
    description: "Futuristic premium news for global digital culture."
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-dark.png", sizes: "1254x1254", type: "image/png" }
    ],
    shortcut: "/favicon.ico",
    apple: "/favicon-dark.png"
  },
  manifest: "/manifest.webmanifest"
};

export function PublicationDocument({ children, locale = "en" }: Readonly<{ children: ReactNode; locale?: Locale }>) {
  const adSense = getAdSenseAccountConfig(process.env);
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={`${orbitron.variable} ${inter.variable} ${articleDisplay.variable}`}>
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        <meta name="linkatomic-verify-code" content="0d1a61d86f17ff81d169e4f634bf8f8c" />
        <meta name="publisuites-verify-code" content="aHR0cHM6Ly9wcmVzZGEuY29t" />
        {adSense.clientId && <meta name="google-adsense-account" content={adSense.clientId} />}
        {locale === "ar" && <style data-arabic-critical-font dangerouslySetInnerHTML={{ __html: arabicCriticalFontCss }} />}
      </head>
      <body>
        <AdSenseProvider config={adSense}>
        <AnalyticsConsentProvider locale={locale}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd()) }}
        />
        <Header locale={locale} />
        {children}
        <Analytics />
        <Footer locale={locale} />
        </AnalyticsConsentProvider>
        </AdSenseProvider>
      </body>
    </html>
  );
}
