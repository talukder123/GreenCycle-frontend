import Link from "next/link";
import { RecycleIcon } from "@/components/ui/icons";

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
        className={`flex h-9 w-9 items-center justify-center rounded-lg bg-forest transition-colors duration-200 group-hover:bg-deep-green ${
          isOnDark ? "text-mint" : "text-white"
        }`}
      >
        <RecycleIcon className="h-5 w-5" />
      </span>
      <span
        className={`font-heading text-xl font-bold leading-tight tracking-tight ${
          isOnDark ? "text-white" : "text-midnight"
        }`}
      >
        Green
        <span className={isOnDark ? "text-mint" : "text-forest"}>Cycle</span>
      </span>
    </Link>
  );
}
