"use client";

import Image, { getImageProps, type ImageProps } from "next/image";
import { accurateImageCandidates } from "@/lib/responsiveImage";

// Element-scoped client state, matching Next's one load callback per src.
const completedSources = new WeakMap<HTMLImageElement, string>();

/** Keep Next's layout/loading attributes, with descriptors matching our static assets. */
export default function StaticImage(input: ImageProps) {
  // Blur placeholders require Next's load lifecycle. There are no such article
  // images today; preserve that behavior if one is introduced later.
  if (input.placeholder === "blur" || input.onLoadingComplete) return <Image {...input} alt={input.alt} />;
  const { fetchPriority, ...props } = getImageProps(input).props;
  // React 18 recognizes the browser attribute in its lowercase spelling.
  const priorityProps = { fetchpriority: fetchPriority || (input.priority ? "high" : undefined) };
  const responsive = accurateImageCandidates(props.srcSet, props.sizes, props.width);
  const onLoad: ImageProps["onLoad"] = input.onLoad ? event => {
    const image = event.currentTarget;
    if (completedSources.get(image) === image.src) return;
    completedSources.set(image, image.src);
    input.onLoad?.(event);
  } : undefined;
  const replayCompletedImage = (image: HTMLImageElement | null) => {
    if (!image?.complete) return;
    const source = image.src;
    const type = image.naturalWidth ? (input.onLoad ? "load" : null) : (input.onError ? "error" : null);
    if (type) queueMicrotask(() => {
      // Cached loads/errors may finish before hydration attaches callbacks.
      if (image.isConnected && image.complete && image.src === source) image.dispatchEvent(new Event(type));
    });
  };
  // Next's React renderer emits the eager hero's head preload automatically.
  // A second manual hint would duplicate it. The built-HTML gate checks this.
  // getImageProps retains fill positioning, dimensions, decoding and lazy loading.
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...props} {...responsive} {...priorityProps} ref={replayCompletedImage} alt={input.alt} onLoad={onLoad} />;
}
