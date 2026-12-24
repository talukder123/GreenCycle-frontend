import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/icons";

export function RecyclingAwarenessSection() {
  return (
    <section className="relative w-full overflow-hidden bg-midnight">
      <Image
        src="/images/hero-forest.jpg"
        alt="Sunlight filtering through a green forest"
        fill
        sizes="100vw"
        className="object-cover object-center"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-midnight/80 via-midnight/65 to-midnight/90"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-midnight/80 via-midnight/10 to-midnight/35"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl gap-10 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-16 lg:px-8 lg:py-32">
        <div>
          <p className="font-heading text-xs font-semibold uppercase tracking-[0.22em] text-mint/80">
            Recycling Awareness
          </p>
          <h2 className="mt-5 max-w-3xl font-heading text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
            What We Throw Away Today Shapes Our Tomorrow.
          </h2>
        </div>

        <div className="max-w-xl">
          <p className="font-sans text-base leading-7 text-mint/85 sm:text-lg sm:leading-8">
            Waste is not always the end of a product&apos;s journey. With proper
            collection, sorting, and recycling, many discarded materials can
            become valuable resources again. Every responsible decision brings
            us closer to a cleaner environment.
          </p>

          <p className="mt-8 font-heading text-sm font-semibold uppercase tracking-[0.2em] text-mint">
            Small Actions. Meaningful Change.
          </p>

          <Link
            href="/services"
            className="mt-6 inline-flex items-center gap-2 font-heading text-sm font-semibold text-white underline-offset-8 transition-colors duration-200 hover:text-mint hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint focus-visible:ring-offset-2 focus-visible:ring-offset-midnight"
          >
            Explore Our Services
            <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
