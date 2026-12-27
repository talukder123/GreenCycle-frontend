"use client";

import { useState } from "react";
import Image from "next/image";
import { UserRound } from "lucide-react";
import { getProfileInitials } from "@/lib/profile";
import { cn } from "@/lib/utils";

export function ProfileAvatar({
  src,
  name,
  className,
}: {
  src: string | null;
  name: string;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const canRenderImage = Boolean(src) && failedSrc !== src;
  const initials = getProfileInitials(name);

  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-md border border-deep-green/15 bg-mint/20",
        className
      )}
    >
      {canRenderImage && src ? (
        <Image
          src={src}
          alt={`${name || "Customer"} profile photo`}
          fill
          unoptimized
          sizes="96px"
          className="object-cover"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex h-full w-full items-center justify-center text-forest"
        >
          {initials ? (
            <span className="font-heading text-2xl font-bold">
              {initials}
            </span>
          ) : (
            <UserRound className="size-8" />
          )}
        </div>
      )}
    </div>
  );
}
