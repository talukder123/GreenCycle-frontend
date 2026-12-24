"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { CloseIcon, MenuIcon } from "@/components/ui/icons";
import { signOut, useSession } from "@/lib/auth-client";
import { clearAccessTokenCache } from "@/lib/api/auth-token";
import { getDashboardPath } from "@/lib/roles";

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
              <>
                <Link
                  href={getDashboardPath(user.role)}
                  className={`${primaryButtonClasses} h-10 px-5`}
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={isSigningOut}
                  className={`${secondaryButtonClasses} h-10 px-5 disabled:opacity-70`}
                >
                  {isSigningOut ? (
                    <>
                      <LoaderCircle className="mr-2 size-4 animate-spin" />
                      Signing out...
                    </>
                  ) : (
                    "Logout"
                  )}
                </button>
              </>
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
              <>
                <Link
                  href={getDashboardPath(user.role)}
                  onClick={() => setMenuOpen(false)}
                  className={`${primaryButtonClasses} h-11 w-full px-5`}
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={isSigningOut}
                  className={`${secondaryButtonClasses} h-11 w-full px-5 disabled:opacity-70`}
                >
                  {isSigningOut ? (
                    <>
                      <LoaderCircle className="mr-2 size-4 animate-spin" />
                      Signing out...
                    </>
                  ) : (
                    "Logout"
                  )}
                </button>
              </>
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
