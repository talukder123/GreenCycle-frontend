"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  MapPin,
  PackagePlus,
  Recycle,
  Tags,
  Truck,
  UserRound,
  UsersRound,
  Warehouse,
  type LucideIcon,
} from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import type { UserRole } from "@/lib/roles";

type DashboardNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

type DashboardRoleNavigation = {
  overviewHref: string;
  items: readonly DashboardNavItem[];
};

const ROLE_NAVIGATION: Record<UserRole, DashboardRoleNavigation> = {
  customer: {
    overviewHref: "/dashboard",
    items: [
      {
        label: "Overview",
        href: "/dashboard",
        icon: LayoutDashboard,
      },
      {
        label: "Request Waste Collection",
        href: "/dashboard/request-pickup",
        icon: PackagePlus,
      },
      {
        label: "My Collection Requests",
        href: "/dashboard/requests",
        icon: ClipboardList,
      },
      {
        label: "Payment History",
        href: "/dashboard/payments",
        icon: CreditCard,
      },
      {
        label: "My Profile",
        href: "/dashboard/profile",
        icon: UserRound,
      },
    ],
  },
  operator: {
    overviewHref: "/operator/dashboard",
    items: [
      {
        label: "Overview",
        href: "/operator/dashboard",
        icon: LayoutDashboard,
      },
      {
        label: "My Assigned Requests",
        href: "/operator/requests",
        icon: Truck,
      },
      {
        label: "Waste Sorting & Recycling",
        href: "/operator/recycling",
        icon: Recycle,
      },
      {
        label: "My Profile",
        href: "/operator/profile",
        icon: UserRound,
      },
    ],
  },
  admin: {
    overviewHref: "/admin/dashboard",
    items: [
      {
        label: "Overview",
        href: "/admin/dashboard",
        icon: LayoutDashboard,
      },
      {
        label: "Manage Categories",
        href: "/admin/categories",
        icon: Tags,
      },
      {
        label: "Manage Operators",
        href: "/admin/operators",
        icon: UsersRound,
      },
      {
        label: "Manage Collection Areas",
        href: "/admin/areas",
        icon: MapPin,
      },
      {
        label: "Recycling Centers",
        href: "/admin/recycling-centers",
        icon: Warehouse,
      },
      {
        label: "Manage Collection Requests",
        href: "/admin/requests",
        icon: ClipboardCheck,
      },
    ],
  },
};

const SIDEBAR_THEME_VARIABLES =
  "[--sidebar:#052e16] [--sidebar-foreground:#ffffff] [--sidebar-primary:#bbf7d0] [--sidebar-primary-foreground:#052e16] [--sidebar-accent:#166534] [--sidebar-accent-foreground:#bbf7d0] [--sidebar-border:rgba(187,247,208,0.18)] [--sidebar-ring:#bbf7d0]";

function isActiveRoute(
  pathname: string,
  item: DashboardNavItem,
  overviewHref: string
) {
  if (pathname === item.href) {
    return true;
  }

  if (item.href === overviewHref) {
    return false;
  }

  return pathname.startsWith(`${item.href}/`);
}

export function DashboardSidebar({ role }: { role: UserRole }) {
  const pathname = usePathname();
  const { state, isMobile, setOpenMobile } = useSidebar();
  const navigation = ROLE_NAVIGATION[role];
  const isCollapsed = state === "collapsed" && !isMobile;

  useEffect(() => {
    if (isMobile) {
      setOpenMobile(false);
    }
  }, [pathname, isMobile, setOpenMobile]);

  return (
    <Sidebar
      collapsible="icon"
      variant="sidebar"
      className="border-r border-deep-green/20"
    >
      <div
        className={`flex h-full flex-col bg-midnight text-white ${SIDEBAR_THEME_VARIABLES}`}
      >
        <SidebarHeader className="h-16 justify-center border-b border-white/10 p-2">
          <BrandLogo
            variant="on-dark"
            className={
              isCollapsed
                ? "justify-center gap-0 [&>span:first-child]:size-8 [&>span:last-child]:hidden"
                : ""
            }
          />
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup className="p-2">
            <SidebarGroupLabel className="font-heading text-[11px] font-semibold uppercase tracking-[0.16em] text-mint/70">
              Navigation
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {navigation.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActiveRoute(
                    pathname,
                    item,
                    navigation.overviewHref
                  );

                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        render={<Link href={item.href} />}
                        isActive={active}
                        tooltip={item.label}
                        className="rounded-md font-heading font-medium data-active:ring-1 data-active:ring-inset data-active:ring-mint/40"
                      >
                        <Icon className="size-4" />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        {isMobile ? null : <SidebarRail />}
      </div>
    </Sidebar>
  );
}
