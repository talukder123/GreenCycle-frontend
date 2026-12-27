import { ShieldCheck } from "lucide-react";
import { LogoutButton } from "@/components/dashboard/LogoutButton";
import { NotificationBell } from "@/components/dashboard/NotificationBell";
import { SidebarTrigger } from "@/components/ui/sidebar";
import type { UserRole } from "@/lib/roles";

const ROLE_LABELS: Record<UserRole, string> = {
  customer: "Customer",
  operator: "Operator",
  admin: "Admin",
};

type DashboardHeaderProps = {
  user: {
    name: string;
    role: UserRole;
  };
};

export function DashboardHeader({ user }: DashboardHeaderProps) {
  const roleLabel = ROLE_LABELS[user.role];

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-deep-green/15 bg-white px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <SidebarTrigger className="size-9 shrink-0 rounded-md border border-deep-green/15 bg-surface text-midnight hover:bg-mint/40 hover:text-deep-green" />

        <span
          aria-hidden="true"
          className="hidden h-6 w-px bg-border sm:block"
        />

        <div className="hidden min-w-0 sm:block">
          <p className="truncate font-heading text-sm font-semibold text-midnight">
            {roleLabel} Workspace
          </p>
          <p className="truncate font-sans text-xs text-ink/60">
            GreenCycle dashboard
          </p>
        </div>
      </div>

      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <NotificationBell role={user.role} />

        <div className="min-w-0 text-right">
          <p className="max-w-24 truncate font-heading text-xs font-semibold text-midnight sm:max-w-48 sm:text-sm">
            {user.name}
          </p>
          <p className="inline-flex items-center justify-end gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-forest sm:text-[11px]">
            <ShieldCheck className="size-3 sm:size-3.5" />
            {roleLabel}
          </p>
        </div>

        <LogoutButton />
      </div>
    </header>
  );
}
