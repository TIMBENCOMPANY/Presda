import type { Metadata } from "next";
import { HomePageContent } from "@/components/HomePageContent";
import { homeMetadata, homeJsonLd } from "@/lib/homeSeo";

// Keep the homepage cached; refresh its daily edition without a deployment.
export const revalidate = 3600;

export const metadata: Metadata = homeMetadata("en");

export default function HomePage() {
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd("en")).replace(/</g, "\\u003c") }} />
    <HomePageContent />
  </>;
}
