"use client";

import { useEffect, useRef, useState } from "react";

type ImgProps = React.ImgHTMLAttributes<HTMLImageElement>;

/**
 * <picture> for banner artwork that removes itself if the file fails to load, so the brand panel
 * underneath shows instead of the browser's broken-image glyph. Props come from getImageProps().
 */
export function BannerPicture({ desktop, mobileSrcSet, className }: { desktop: ImgProps; mobileSrcSet?: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  // A load error can fire before hydration attaches onError.
  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed) return null;
  return (
    <picture>
      {mobileSrcSet && <source media="(max-width: 767px)" srcSet={mobileSrcSet} />}
      <img {...desktop} ref={ref} alt="" onError={() => setFailed(true)} className={className} />
    </picture>
  );
}
