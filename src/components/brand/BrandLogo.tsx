import Image from "next/image";
import Link from "next/link";

type BrandLogoProps = {
  className?: string;
  variant?: "default" | "on-dark";
};

export function BrandLogo({
  className = "",
  variant = "default",
}: BrandLogoProps) {
  const isOnDark = variant === "on-dark";

  return (
    <Link
      href="/"
      aria-label="GreenCycle home"
      className={`group inline-flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
        isOnDark
          ? "focus-visible:ring-mint focus-visible:ring-offset-midnight"
          : "focus-visible:ring-forest focus-visible:ring-offset-white"
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className="relative flex h-10 w-[60px] shrink-0 items-center justify-center"
      >
        <Image
          src="/images/greenCycle_logo.png"
          alt=""
          width={1536}
          height={1024}
          sizes="60px"
          loading="eager"
          className="h-full w-full object-contain"
        />
      </span>
      <span
        className={`font-heading text-xl font-bold leading-tight tracking-tight ${
          isOnDark ? "text-white" : "text-midnight"
        }`}
      >
        Green
        <span className={isOnDark ? "text-mint" : "text-forest"}>
          Cycle
        </span>
      </span>
    </Link>
  );
}
