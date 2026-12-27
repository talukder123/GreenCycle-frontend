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
import "./globals.css";

export default function GlobalError({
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
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-surface font-sans text-ink">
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
      </body>
    </html>
  );
}
