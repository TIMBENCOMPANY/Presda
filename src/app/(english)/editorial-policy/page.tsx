import type { Metadata } from "next";
import { StaticPageShell } from "@/components/StaticPageShell";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Editorial Policy",
  description: "PRESDA editorial policy covering accuracy, sourcing, fact-checking, independence, corrections, and newsroom standards.",
  path: "/editorial-policy/"
});

export default function EditorialPolicyPage() {
  return (
    <StaticPageShell
      eyebrow="Editorial Standards"
      title="Editorial Policy"
      description="PRESDA's editorial policy explains the standards behind our reporting, analysis, sourcing, corrections, and independence."
      canonicalPath="/editorial-policy/"
      sections={[
        {
          title: "Accuracy",
          body: [
            "PRESDA aims to publish accurate, fair, and clearly presented journalism. A report should distinguish what a document establishes from our interpretation. When facts change, the original publication date remains part of the record.",
            "When facts are uncertain or still developing, our coverage should make that uncertainty clear to readers."
          ]
        },
        {
          title: "Sourcing",
          body: [
            "PRESDA relies on official records, direct statements, credible news organizations, expert context, public data, and clearly attributed sources.",
            "A press release establishes what an organization says. Independent evidence is needed to evaluate a disputed claim. A private-life rumor repeated by several outlets may still come from a single source."
          ]
        },
        {
          title: "Fact-Checking",
          body: [
            "Check a figure against the original table, including its date, units and population. For a study, identify the design and limitations. A reported association alone cannot show causation.",
            "Opinion, analysis, speculation, and reported fact should be clearly separated so readers understand what is known and what is interpretation."
          ]
        },
        {
          title: "Independence",
          body: [
            "PRESDA's editorial decisions are made independently from advertising, sponsorship, partnerships, and commercial relationships.",
            "Any sponsored material or paid placement should be labeled clearly and should not be presented as independent editorial reporting."
          ]
        },
        {
          title: "Accountability",
          body: [
            "PRESDA is independently owned and operated. The Publisher & Editor-in-Chief is responsible for editorial decisions. PRESDA Editorial and PRESDA Sport are shared publication bylines, not claims that a named individual or subject specialist authored every article.",
            "Readers can report potential errors by contacting contact@presda.com.",
            "Meaningful corrections are reviewed and handled according to the PRESDA corrections policy."
          ],
          links: [{ href: "/ai-transparency/", label: "AI and translation policy" }, { href: "/corrections-policy/", label: "Corrections Policy" }]
        }
      ]}
    />
  );
}
