import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LayoutDashboard } from "lucide-react";
import {
  SystemErrorPage,
  systemErrorPrimaryActionClasses,
  systemErrorSecondaryActionClasses,
} from "@/components/errors/SystemErrorPage";
import { HomeIcon } from "@/components/ui/icons";
import { getServerSession } from "@/lib/auth-server";
import { getDashboardPath, normalizeRole } from "@/lib/roles";

const ROLE_LABELS = {
  admin: "Admin",
  operator: "Operator",
  customer: "Customer",
} as const;

export const metadata: Metadata = {
  title: "Access Denied",
  description:
    "Your account does not have permission to access this page.",
};

export default async function AccessDeniedPage() {
  const session = await getServerSession();

  if (!session) {
    redirect("/unauthorized");
  }

  const role = normalizeRole(session.user.role);
  const dashboardPath = getDashboardPath(role);
  const roleLabel = ROLE_LABELS[role];

  return (
    <SystemErrorPage
      code="403"
      title="Access Denied"
      description={`Your ${roleLabel} account does not have permission to access this page. Continue from your own dashboard instead.`}
      actions={
        <>
          <Link href={dashboardPath} className={systemErrorPrimaryActionClasses}>
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            Back to Dashboard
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
