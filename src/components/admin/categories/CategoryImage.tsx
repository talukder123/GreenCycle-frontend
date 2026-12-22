"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

type CategoryImageProps = {
  src: string;
  alt: string;
  className?: string;
};

export function CategoryImage({ src, alt, className }: CategoryImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const canRenderImage = Boolean(src) && failedSrc !== src;

  if (canRenderImage) {
    return (
      <div className={cn("relative h-full w-full", className)}>
        <Image
          src={src}
          alt={alt}
          fill
          unoptimized
          sizes="(max-width: 768px) 100vw, 480px"
          onError={() => setFailedSrc(src)}
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={cn(
        "flex h-full w-full items-center justify-center bg-mint/30 text-forest",
        className
      )}
    >
      <ImageOff className="size-5" aria-hidden="true" />
    </div>
  );
}
