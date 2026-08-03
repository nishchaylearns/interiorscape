"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

const PLACEHOLDER = "/images/placeholder.svg";

/**
 * SafeImage — drop-in for next/image that falls back to the studio
 * placeholder SVG when the source 404s. Lets us scaffold pages before
 * real photography has been uploaded.
 */

export function SafeImage(props: ImageProps) {
  const [src, setSrc] = useState(props.src);
  const [errored, setErrored] = useState(false);

  return (
    <Image
      {...props}
      src={src}
      onError={() => {
        if (!errored) {
          setErrored(true);
          setSrc(PLACEHOLDER);
        }
      }}
      // SVG placeholder doesn't need next/image optimisation
      unoptimized={errored || (typeof src === "string" && src.endsWith(".svg"))}
    />
  );
}
