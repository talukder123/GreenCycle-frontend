"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/brand/BrandLogo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CloseIcon, MenuIcon } from "@/components/ui/icons";
import { signOut, useSession } from "@/lib/auth-client";
import { clearAccessTokenCache } from "@/lib/api/auth-token";
import { getProfileInitials } from "@/lib/profile";
import {
  getDashboardPath,
  normalizeRole,
} from "@/lib/roles";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Waste Categories", href: "/waste-categories" },
] as const;

const buttonBaseClasses =
  "inline-flex items-center justify-center rounded-md font-heading text-sm font-semibold min-w-24 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-white";

const primaryButtonClasses = `${buttonBaseClasses} bg-forest text-white hover:bg-deep-green`;

const secondaryButtonClasses = `${buttonBaseClasses} border border-forest/30 bg-white text-deep-green hover:border-forest/60 hover:bg-mint/40`;

function isActiveRoute(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

function getProfilePath(role: unknown): string {
  switch (normalizeRole(role)) {
    case "operator":
      return "/operator/profile";
    case "admin":
      return "/admin/dashboard";
    default:
      return "/dashboard/profile";
  }
}

type NavbarUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: unknown;
};

const accountMenuTriggerClasses =
  "group inline-flex h-10 items-center gap-1.5 rounded-full border border-deep-green/20 bg-white p-1 pr-2.5 shadow-xs transition-colors duration-150 hover:border-forest/45 hover:bg-mint/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white aria-[expanded=true]:border-forest/45 aria-[expanded=true]:bg-mint/20 motion-reduce:transition-none";

const accountMenuItemClasses =
  "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 font-heading text-sm font-semibold text-white/90! outline-none transition-colors duration-150 hover:bg-forest/55 hover:text-white/90! focus:bg-forest/55 focus:text-white/90! active:bg-forest/55 active:text-white/90! data-highlighted:bg-forest/55 data-highlighted:text-white/90! [&_*]:text-white/90! disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none";

const accountMenuLogoutClasses =
  "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 font-heading text-sm font-semibold text-red-300! outline-none transition-colors duration-150 hover:bg-red-500/15 hover:text-red-300! focus:bg-red-500/15 focus:text-red-300! active:bg-red-500/15 active:text-red-300! data-highlighted:bg-red-500/15 data-highlighted:text-red-300! [&_*]:text-red-300! disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none";

const accountMenuIconClasses = "size-4 shrink-0";

function NavbarUserMenu({
  user,
  isSigningOut,
  onSignOut,
  onNavigate,
}: {
  user: NavbarUser;
  isSigningOut: boolean;
  onSignOut: () => Promise<void>;
  onNavigate?: () => void;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const image =
    typeof user.image === "string" && user.image.trim().length > 0
      ? user.image.trim()
      : null;
  const canRenderImage = image !== null && failedSrc !== image;
  const name = typeof user.name === "string" ? user.name.trim() : "";
  const email = typeof user.email === "string" ? user.email.trim() : "";
  const initials = getProfileInitials(name);
  const dashboardPath = getDashboardPath(user.role);
  const profilePath = getProfilePath(user.role);
  const handleNavigate = () => {
    onNavigate?.();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        type="button"
        aria-label="Account menu"
        className={accountMenuTriggerClasses}
      >
        <span className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-mint/40 text-deep-green ring-1 ring-forest/10">
          {canRenderImage && image ? (
            <Image
              src={image}
              alt=""
              fill
              unoptimized
              sizes="32px"
              className="object-cover"
              onError={() => setFailedSrc(image)}
            />
          ) : initials ? (
            <span
              aria-hidden="true"
              className="font-heading text-[11px] font-bold leading-none"
            >
              {initials}
            </span>
          ) : (
            <UserRound className="size-4" aria-hidden="true" />
          )}
        </span>
        <ChevronDown
          className="size-4 text-deep-green transition-transform duration-150 group-data-[popup-open]:rotate-180 motion-reduce:transition-none"
          aria-hidden="true"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={6}
        aria-label="Account menu"
        className="w-56! min-w-56! rounded-xl! border border-white/10 bg-midnight/90! bg-linear-to-b from-white/[0.09] via-transparent to-white/[0.04] p-1 text-white! shadow-[0_18px_50px_-12px_rgba(0,0,0,0.55)]! ring-0! backdrop-blur-xl duration-150!"
      >
        <div className="flex min-w-0 flex-col gap-0.5 px-2.5 py-2">
          <p className="truncate font-heading text-[13px] font-semibold text-white">
            {name || "Account"}
          </p>
          {email ? (
            <p className="truncate font-sans text-[11px] text-white/60">
              {email}
            </p>
          ) : null}
        </div>

        <DropdownMenuSeparator className="my-1 bg-white/10!" />

        <DropdownMenuItem
          className={accountMenuItemClasses}
          render={
            <Link
              href={dashboardPath}
              onClick={handleNavigate}
            />
          }
        >
          <LayoutDashboard
            className={accountMenuIconClasses}
            aria-hidden="true"
          />
          <span>Dashboard</span>
        </DropdownMenuItem>

        <DropdownMenuItem
          className={accountMenuItemClasses}
          render={
            <Link
              href={profilePath}
              onClick={handleNavigate}
            />
          }
        >
          <UserRound
            className={accountMenuIconClasses}
            aria-hidden="true"
          />
          <span>Profile</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="my-1 bg-white/10!" />

        <DropdownMenuItem
          className={accountMenuLogoutClasses}
          disabled={isSigningOut}
          onClick={() => {
            void onSignOut();
          }}
        >
          {isSigningOut ? (
            <LoaderCircle
              className={`${accountMenuIconClasses} animate-spin motion-reduce:animate-none`}
              aria-hidden="true"
            />
          ) : (
            <LogOut
              className={accountMenuIconClasses}
              aria-hidden="true"
            />
          )}
          <span>Logout</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const user = session?.user;

  async function handleSignOut() {
    if (isSigningOut) return;
    setIsSigningOut(true);
    setMenuOpen(false);

    try {
      const { error } = await signOut();

      if (error) {
        toast.error("Sign-out failed", {
          description: "Please try signing out again.",
        });
        return;
      }

      clearAccessTokenCache();

      toast.success("Signed out", {
        description: "You have been signed out securely.",
      });
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Sign-out failed", {
        description: "Please try signing out again.",
      });
    } finally {
      setIsSigningOut(false);
    }
  }

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Element &&
        event.target.closest('[data-slot="dropdown-menu-content"]')
      ) {
        return;
      }

      if (
        event.target instanceof Node &&
        headerRef.current &&
        !headerRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };

    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const handleViewportChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMenuOpen(false);
      }
    };

    desktopQuery.addEventListener("change", handleViewportChange);
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      desktopQuery.removeEventListener("change", handleViewportChange);
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [menuOpen]);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 border-b border-slate-200/80 bg-white"
    >
      <div className="relative mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav
          aria-label="Primary"
          className="hidden h-full items-stretch lg:absolute lg:left-1/2 lg:flex lg:-translate-x-1/2"
        >
          {NAV_LINKS.map((link) => {
            const active = isActiveRoute(pathname, link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex items-center px-3.5 font-heading text-[15px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest xl:px-4 ${
                  active
                    ? "text-forest"
                    : "text-ink/80 hover:text-deep-green"
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-3.5 bottom-0 h-0.5 bg-forest transition-opacity duration-200 xl:inset-x-4 ${
                    active ? "opacity-100" : "opacity-0"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-3 lg:flex">
            {isPending ? (
              <div
                aria-hidden="true"
                className="h-10 w-44 animate-pulse rounded-md bg-surface"
              />
            ) : user ? (
              <NavbarUserMenu
                user={user}
                isSigningOut={isSigningOut}
                onSignOut={handleSignOut}
              />
            ) : (
              <>
                <Link
                  href="/login"
                  className={`${secondaryButtonClasses} h-10 px-5`}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className={`${primaryButtonClasses} h-10 px-5`}
                >
                  Register
                </Link>
              </>
            )}
          </div>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-midnight transition-colors duration-200 hover:border-forest/40 hover:bg-mint/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-white lg:hidden"
          >
            {menuOpen ? (
              <CloseIcon className="h-5 w-5" />
            ) : (
              <MenuIcon className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        aria-hidden={!menuOpen}
        className={`${
          menuOpen
            ? "block motion-safe:animate-[navbar-menu-in_160ms_ease-out]"
            : "hidden"
        } absolute inset-x-0 top-full z-50 border-b border-slate-200 bg-white shadow-sm lg:hidden`}
      >
        <nav
          aria-label="Mobile navigation"
          className="mx-auto max-w-7xl px-4 pb-6 pt-3 sm:px-6"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const active = isActiveRoute(pathname, link.href);

              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex h-11 items-center justify-between rounded-md px-3 font-heading text-[15px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest ${
                      active
                        ? "bg-mint/50 text-deep-green"
                        : "text-ink hover:bg-surface hover:text-deep-green"
                    }`}
                  >
                    <span>{link.label}</span>
                    {active ? (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-forest"
                      />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-200 pt-4">
            {isPending ? (
              <div
                aria-hidden="true"
                className="col-span-2 h-11 w-full animate-pulse rounded-md bg-surface"
              />
            ) : user ? (
              <div className="col-span-2 flex justify-end">
                <NavbarUserMenu
                  user={user}
                  isSigningOut={isSigningOut}
                  onSignOut={handleSignOut}
                  onNavigate={() => setMenuOpen(false)}
                />
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className={`${secondaryButtonClasses} h-11 w-full px-5`}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMenuOpen(false)}
                  className={`${primaryButtonClasses} h-11 w-full px-5`}
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
