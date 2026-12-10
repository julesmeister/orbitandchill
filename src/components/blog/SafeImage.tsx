/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useState } from "react";
import { Skeleton } from "@/components/base/skeleton/skeleton";
import { cx } from "@/utils/cx";
import AnimatedZodiacCard from "./AnimatedZodiacCard";

interface SafeImageProps {
  src: string;
  alt: string;
  fallbackCategory?: string;
  className?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  priority?: boolean;
  quality?: number;
}

export default function SafeImage({ src, alt, fallbackCategory = "Astrology", className, fill = false, width, height, priority = false }: SafeImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return <AnimatedZodiacCard category={fallbackCategory} />;
  }

  return (
    <div className={cx("relative h-full w-full", fill && "absolute inset-0")}>
      {loadedSrc !== src && <Skeleton className="absolute inset-0 h-full w-full rounded-none" />}
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        className={cx("h-full w-full object-cover transition-opacity", loadedSrc === src ? "opacity-100" : "opacity-0", className)}
        onError={() => setFailedSrc(src)}
        onLoad={() => setLoadedSrc(src)}
        loading={priority ? "eager" : "lazy"}
      />
    </div>
  );
}
