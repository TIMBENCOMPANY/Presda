import { StaticPageShell } from "@/components/StaticPageShell";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "AI and translation at PRESDA",
  description: "How to interpret PRESDA bylines, automated translation checks, source descriptions and editorial illustrations.",
  path: "/ai-transparency/"
});

export default function TransparencyPage() {
  return (
    <StaticPageShell
      eyebrow="Editorial standards"
      title="AI and translation at PRESDA"
      description="AI tools help prepare translations, edit wording and create some of our editorial illustrations. PRESDA remains responsible for what it publishes."
      canonicalPath="/ai-transparency/"
      sections={[
        {
          title: "Reporting and evidence",
          body: [
            "PRESDA articles draw on material such as research papers, archives, official records and published reporting. Look for a link beside a claim or in the sources at the end. AI output alone cannot establish a fact, authenticate a photograph or verify a quotation.",
            "Shared bylines identify PRESDA Editorial or PRESDA Sport. They do not establish that a reporter witnessed an event or that a clinician reviewed a health article."
          ],
          links: [{ href: "/authors/", label: "Our bylines" }, { href: "/about/#founder", label: "Founder and responsibility" }]
        },
        {
          title: "Reading a translation",
          body: [
            "Many French, Arabic and Spanish editions use AI translation and automated terminology checks. The language selector connects each edition to its English source. Some references retain an English description to identify the exact document.",
            "Software compares paragraph structure, source links and image paths. It can miss a change in meaning, an awkward phrase or a mistranslated medical term. An automated check does not establish human review."
          ]
        },
        {
          title: "Images and reconstructions",
          body: [
            "An editorial illustration may imagine a historical scene, demonstrate a concept or depict an event for which no verified photograph is available. It cannot establish what a person looked like or what happened at a particular moment.",
            "Look for the caption, image description and credit. If a picture appears to document a real event but its origin is unclear, send us the page link and identify the image."
          ]
        },
        {
          title: "Report a problem",
          body: ["Email contact@presda.com with the article link, language, disputed wording or image and any relevant evidence. Please leave out private medical or identity documents."],
          links: [{ href: "/corrections-policy/", label: "How to request a correction" }, { href: "/editorial-policy/", label: "Editorial policy" }]
        }
      ]}
    />
  );
}
