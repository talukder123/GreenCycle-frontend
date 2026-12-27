import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LogIn } from "lucide-react";
import {
  SystemErrorPage,
  systemErrorPrimaryActionClasses,
  systemErrorSecondaryActionClasses,
} from "@/components/errors/SystemErrorPage";
import { HomeIcon } from "@/components/ui/icons";
import { getServerSession } from "@/lib/auth-server";
import { getDashboardPath, normalizeRole } from "@/lib/roles";

export const metadata: Metadata = {
  title: "Login Required",
  description:
    "You need to sign in to access this page. Log in to your GreenCycle account to continue.",
};

export default async function UnauthorizedPage() {
  const session = await getServerSession();

  if (session) {
    redirect(getDashboardPath(normalizeRole(session.user.role)));
  }

  return (
    <SystemErrorPage
      code="401"
      title="Login Required"
      description="You need to sign in to access this page. Log in to your GreenCycle account, or return to the home page."
      actions={
        <>
          <Link href="/login" className={systemErrorPrimaryActionClasses}>
            <LogIn className="h-4 w-4" aria-hidden="true" />
            Login
          </Link>
          <Link href="/" className={systemErrorSecondaryActionClasses}>
            <HomeIcon className="h-4 w-4" />
            Go Home
          </Link>
        </>
      }
    />
  );
}
