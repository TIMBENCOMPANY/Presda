import manifest from "./image-manifest.generated.json";

const variants = manifest as unknown as Record<string, [number, string][]>;
const widths = new Map(Object.values(variants).flat().map(([width, url]) => [url, width]));

/** Describe the existing asset bytes, including originals smaller than a requested slot. */
export function accurateImageCandidates(srcSet?: string, sizes?: string, width?: number | string) {
  if (!srcSet) return { srcSet, sizes };
  const candidates = srcSet.split(",").map(candidate => candidate.trim().split(/\s+/));
  if (!candidates.every(([url]) => widths.has(url))) return { srcSet, sizes };
  const unique = new Map(candidates.map(([url]) => [widths.get(url)!, url]));
  return {
    srcSet: Array.from(unique).sort(([a], [b]) => a - b).map(([pixels, url]) => `${url} ${pixels}w`).join(", "),
    sizes: sizes || (width ? `${width}px` : undefined)
  };
}
