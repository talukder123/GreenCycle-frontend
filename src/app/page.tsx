import Link from "next/link";
import { ArrowRightIcon, RecycleIcon } from "@/components/ui/icons";

const workflowSteps = [
  {
    step: "01",
    title: "Request a pickup",
    description:
      "Select your waste categories, estimated weight, and preferred collection time.",
  },
  {
    step: "02",
    title: "We schedule & collect",
    description:
      "Our team confirms the pickup slot and records the actual collected weight.",
  },
  {
    step: "03",
    title: "Pay transparently",
    description:
      "Your final fee is calculated from verified weights and saved category pricing.",
  },
  {
    step: "04",
    title: "We sort & recycle",
    description:
      "Every collected category is processed and tracked from sorting to recycling.",
  },
];

export default function Home() {
  return (
    <main className="flex-1">
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-8 lg:py-24">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2.5 font-heading text-xs font-semibold uppercase tracking-[0.18em] text-forest">
            <span aria-hidden="true" className="h-px w-6 bg-forest" />
            Smart Waste Collection &amp; Recycling
          </p>

          <h1 className="mt-5 font-heading text-4xl font-bold leading-[1.08] tracking-tight text-midnight sm:text-5xl lg:text-6xl">
            Collect waste smarter.
            <br />
            <span className="text-forest">Recycle</span> for a cleaner tomorrow.
          </h1>

          <p className="mt-6 max-w-xl font-sans text-base leading-7 text-ink/75 sm:text-lg sm:leading-8">
            GreenCycle connects households and businesses with dependable waste
            collection, transparent pricing, and responsible recycling — all in
            one simple platform.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/register"
              className="inline-flex h-11 items-center justify-center rounded-md bg-forest px-6 font-heading text-sm font-semibold text-white transition-colors duration-200 hover:bg-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              Request Waste Pickup
              <ArrowRightIcon className="ml-2 h-4 w-4" />
            </Link>
            <Link
              href="/services"
              className="inline-flex h-11 items-center justify-center rounded-md border border-forest/30 bg-white px-6 font-heading text-sm font-semibold text-deep-green transition-colors duration-200 hover:border-forest/60 hover:bg-mint/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              Explore Services
            </Link>
          </div>
        </div>

        <div className="rounded-xl border border-deep-green/20 bg-midnight p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <span
              aria-hidden="true"
              className="flex h-11 w-11 items-center justify-center rounded-lg bg-forest text-mint"
            >
              <RecycleIcon className="h-6 w-6" />
            </span>
            <span className="font-heading text-xs font-semibold uppercase tracking-[0.16em] text-mint">
              How GreenCycle works
            </span>
          </div>

          <h2 className="mt-7 font-heading text-2xl font-semibold leading-snug text-white">
            From pickup request to responsible recycling, every step stays
            clear.
          </h2>

          <ol className="mt-8 space-y-5">
            {workflowSteps.map((item) => (
              <li key={item.step} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-mint/30 font-heading text-xs font-semibold text-mint">
                  {item.step}
                </span>
                <div>
                  <p className="font-heading text-sm font-semibold text-white">
                    {item.title}
                  </p>
                  <p className="mt-1 font-sans text-sm leading-6 text-mint/80">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}
