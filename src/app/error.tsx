"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import {
  SystemErrorPage,
  systemErrorPrimaryActionClasses,
  systemErrorSecondaryActionClasses,
} from "@/components/errors/SystemErrorPage";
import { HomeIcon } from "@/components/ui/icons";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <SystemErrorPage
      code="500"
      title="Internal Server Error"
      description="Something went wrong while loading this page. Please try again, or return to the home page."
      actions={
        <>
          <button
            type="button"
            onClick={reset}
            className={systemErrorPrimaryActionClasses}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Try Again
          </button>
          <Link
            href="/"
            className={systemErrorSecondaryActionClasses}
          >
            <HomeIcon className="h-4 w-4" />
            Go Home
          </Link>
        </>
      }
    />
  );
}
