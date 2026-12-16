import type { Metadata } from "next";
import { StaticPageShell } from "@/components/StaticPageShell";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Corrections Policy",
  description: "PRESDA corrections policy explaining how readers can report errors and how the editorial team reviews and updates corrections.",
  path: "/corrections-policy/"
});

export default function CorrectionsPolicyPage() {
  return (
    <StaticPageShell
      eyebrow="Corrections"
      title="Corrections Policy"
      description="PRESDA takes accuracy seriously and provides a clear process for readers to report possible errors."
      canonicalPath="/corrections-policy/"
      sections={[
        {
          title: "Reporting An Error",
          body: [
            "Readers can report a possible factual error, typo, missing context, attribution issue, or broken link by emailing contact@presda.com.",
            "Please include the article URL, the specific passage in question, the reason you believe it is incorrect, and any supporting source or documentation."
          ]
        },
        {
          title: "A published correction",
          body: ["On December 8, 2026, PRESDA withdrew historical rankings and market values from its company comparison because it could not substantiate a comparable data set. The article retains its original date and explains the change."],
          links: [{ href: "/articles/worlds-most-valuable-companies-in-2026/", label: "Read the market value correction" }]
        },
        {
          title: "Review Process",
          body: [
            "Please include the article link, language, disputed wording and supporting document. A correction to a name, number or quotation should be checked against the corresponding translations as well.",
            "If a correction is needed, PRESDA updates the relevant content and may add a note when the change materially affects the meaning of the article."
          ]
        },
        {
          title: "Clarifications And Updates",
          body: [
            "Some changes are clarifications rather than corrections. These may include additional context, updated figures, fresh developments, or clearer wording.",
            "Fast-moving stories may be updated as new information becomes available."
          ]
        },
        {
          title: "Editorial Accountability",
          body: [
            "PRESDA does not remove accurate reporting simply because it is inconvenient or unfavorable.",
            "We correct meaningful errors, preserve editorial independence, and aim to make important changes transparent to readers."
          ]
        }
      ]}
    />
  );
}
