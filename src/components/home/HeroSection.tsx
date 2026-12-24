import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/icons";
import { getServerSession } from "@/lib/auth-server";
import { getDashboardPath, normalizeRole } from "@/lib/roles";

async function resolvePickupHref(): Promise<string> {
  const session = await getServerSession();

  if (!session) {
    return "/login";
  }

  const role = normalizeRole(session.user.role);

  if (role === "customer") {
    return "/dashboard/request-pickup";
  }

  return getDashboardPath(role);
}

export async function HeroSection() {
  const pickupHref = await resolvePickupHref();

  return (
    <section className="relative flex min-h-[90svh] w-full items-center justify-end overflow-hidden bg-midnight lg:min-h-[92vh]">
      <Image
        src="/images/hero-banner.png"
        alt="GreenCycle worker loading recyclable materials into a recycling truck beside sorting bins"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-midnight/90 via-midnight/60 to-midnight/30 lg:bg-gradient-to-l lg:from-midnight/95 lg:via-midnight/65 lg:to-midnight/20"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-7xl min-h-[90svh] items-center justify-end px-4 py-24 sm:px-6 lg:min-h-[92vh] lg:px-8 lg:py-28">
        <div className="flex w-full max-w-xl flex-col items-end text-right lg:max-w-2xl">
          <h1 className="font-heading text-[clamp(2.25rem,7vw,6rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.04em] text-white">
            GreenCycle
          </h1>

          <p className="mt-6 font-heading text-lg font-medium tracking-wide text-white sm:text-2xl">
            A Cleaner Tomorrow Starts With Us.
          </p>

          <p className="mt-4 max-w-xl font-sans text-sm leading-7 text-mint/90 sm:text-base sm:leading-8">
            GreenCycle makes waste collection and recycling easier for
            households and businesses. Request a pickup online, review
            transparent pricing, and trust that every category is collected and
            recycled responsibly.
          </p>

          <div className="mt-10 flex w-full flex-col items-stretch justify-end gap-3 sm:mt-12 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
            <Link
              href={pickupHref}
              className="inline-flex h-12 items-center justify-center rounded-full border border-white bg-white/5 px-9 font-heading text-xs font-semibold uppercase tracking-[0.22em] text-white backdrop-blur-sm transition-colors duration-200 hover:bg-white hover:text-midnight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-midnight sm:h-14 sm:px-10 sm:text-sm"
            >
              Request Pickup
            </Link>

            <Link
              href="/services"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/40 bg-transparent px-9 font-heading text-xs font-semibold uppercase tracking-[0.22em] text-white transition-colors duration-200 hover:border-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-midnight sm:h-14 sm:px-10 sm:text-sm"
            >
              Explore Services
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
