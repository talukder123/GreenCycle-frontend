"use client";

import type { ReactNode } from "react";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import type { UserRole } from "@/lib/roles";

type DashboardShellUser = {
  name: string;
  email: string;
  phone?: string | null;
  role: UserRole;
};

type DashboardShellProps = {
  user: DashboardShellUser;
  children: ReactNode;
};

export function DashboardShell({ user, children }: DashboardShellProps) {
  return (
    <SidebarProvider className="bg-surface">
      <DashboardSidebar role={user.role} />
      <SidebarInset className="min-h-svh bg-surface">
        <DashboardHeader user={user} />
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
