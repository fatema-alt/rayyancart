"use client";

import Image, { type ImageProps } from "next/image";
import { useState, useEffect } from "react";

interface StoreImageProps extends Omit<ImageProps, "src" | "alt"> {
  src?: string | null;
  alt: string;
  fallbackSrc?: string;
}

export default function StoreImage({
  src,
  alt,
  fallbackSrc = "/placeholder-product.svg",
  unoptimized,
  ...rest
}: StoreImageProps) {
  const cleanSrc = src && String(src).trim() ? String(src).trim() : fallbackSrc;
  const [currentSrc, setCurrentSrc] = useState(cleanSrc);

  useEffect(() => {
    setCurrentSrc(cleanSrc);
  }, [cleanSrc]);

  const shouldBypassOptimizer =
    unoptimized ??
    (currentSrc.startsWith("data:") ||
      currentSrc.startsWith("blob:") ||
      currentSrc.startsWith("/uploads/") ||
      currentSrc.endsWith(".svg"));

  return (
    <Image
      {...rest}
      src={currentSrc}
      alt={alt}
      unoptimized={shouldBypassOptimizer}
      onError={() => {
        if (currentSrc !== fallbackSrc) {
          setCurrentSrc(fallbackSrc);
        }
      }}
    />
  );
}
