"use client";

import { usePathname } from "next/navigation";
import { LogoutButton } from "@/components/dashboard/LogoutButton";
import { NotificationBell } from "@/components/dashboard/NotificationBell";
import { SidebarTrigger } from "@/components/ui/sidebar";
import type { UserRole } from "@/lib/roles";

const ROLE_LABELS: Record<UserRole, string> = {
  customer: "Customer",
  operator: "Operator",
  admin: "Admin",
};

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Customer Dashboard",
  "/dashboard/requests": "My Collection Requests",
  "/dashboard/requests/:id": "Request Details",
  "/dashboard/request-pickup": "Request Waste Pickup",
  "/dashboard/payments": "Payment History",
  "/dashboard/payments/result": "Payment Result",
  "/dashboard/profile": "My Profile",
  "/operator/dashboard": "Operator Dashboard",
  "/operator/requests": "My Assigned Requests",
  "/operator/requests/:id": "Assigned Request Details",
  "/operator/recycling": "Waste Sorting & Recycling",
  "/operator/profile": "My Profile",
  "/admin/dashboard": "Admin Dashboard",
  "/admin/requests": "Manage Collection Requests",
  "/admin/requests/:id": "Request Details",
  "/admin/categories": "Manage Waste Categories",
  "/admin/categories/create": "Create Category",
  "/admin/categories/:id": "Category Details",
  "/admin/areas": "Manage Service Areas",
  "/admin/areas/create": "Create Service Area",
  "/admin/areas/:id": "Service Area Details",
  "/admin/operators": "Manage Operators",
  "/admin/recycling-centers": "Manage Recycling Centers",
};

function getPageTitle(pathname: string, role: UserRole): string {
  const normalizedPath = pathname.replace(/\/+$/, "") || "/";

  if (PAGE_TITLES[normalizedPath]) {
    return PAGE_TITLES[normalizedPath]!;
  }

  const segments = normalizedPath.split("/").filter(Boolean);

  for (let index = 0; index < segments.length; index += 1) {
    const candidate = `/${segments.slice(0, index + 1).join("/")}/:id`;

    if (PAGE_TITLES[candidate]) {
      return PAGE_TITLES[candidate]!;
    }
  }

  switch (role) {
    case "admin":
      return "Admin Dashboard";
    case "operator":
      return "Operator Dashboard";
    default:
      return "Customer Dashboard";
  }
}

type DashboardHeaderProps = {
  user: {
    role: UserRole;
  };
};

export function DashboardHeader({ user }: DashboardHeaderProps) {
  const pathname = usePathname();
  const roleLabel = ROLE_LABELS[user.role];
  const pageTitle = getPageTitle(pathname, user.role);

  return (
    <header className="sticky top-0 z-30 flex h-24 shrink-0 items-center justify-between gap-3 border-b border-deep-green/15 bg-white px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <SidebarTrigger className="size-9 shrink-0 rounded-md border border-deep-green/15 bg-surface text-midnight hover:bg-mint/40 hover:text-deep-green" />

        <span
          aria-hidden="true"
          className="hidden h-6 w-px bg-border sm:block"
        />

        <div className="min-w-0">
          <p className="truncate font-heading text-sm font-semibold text-midnight">
            {pageTitle}
          </p>
          <p className="truncate font-sans text-xs text-ink/60">
            {roleLabel} Workspace
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <NotificationBell role={user.role} />
        <LogoutButton />
      </div>
    </header>
  );
}
