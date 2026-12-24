import Image from "next/image";

type Benefit = {
  title: string;
  description: string;
};

const benefits: Benefit[] = [
  {
    title: "Convenient Collection",
    description:
      "Request a pickup from your home or business in a few simple steps, and our team handles the rest.",
  },
  {
    title: "Reliable Service",
    description:
      "Organized collection through assigned operators, so every pickup has a clear owner.",
  },
  {
    title: "Transparent Pricing",
    description:
      "Clear category-based pricing per kilogram, so you understand your charges before and after collection.",
  },
  {
    title: "Responsible Recycling",
    description:
      "Collected materials are sorted and processed responsibly to reduce waste and support recycling.",
  },
];

export function WhyChooseUsSection() {
  return (
    <section className="relative w-full bg-midnight py-16 sm:py-20 lg:py-28">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <p className="font-heading text-xs font-semibold uppercase tracking-[0.2em] text-mint/70">
              Why GreenCycle
            </p>
            <h2 className="mt-5 max-w-xl font-heading text-4xl font-bold leading-[1.02] tracking-tight text-white sm:text-5xl lg:text-6xl xl:text-7xl">
              Waste Less.
              <br />
              <span className="text-mint">Live Better.</span>
            </h2>
            <p className="mt-6 max-w-lg font-sans text-base leading-7 text-mint/75 sm:mt-8 sm:text-lg sm:leading-8">
              GreenCycle connects households and businesses with dependable
              waste collection and responsible recycling. From the first pickup
              request to the final sorted material, we make it easier to waste
              less and live better.
            </p>
          </div>

          <div className="relative aspect-[4/3] w-full overflow-hidden border border-mint/15 bg-deep-green lg:aspect-[4/5]">
            <Image
              src="/images/why-recycling.jpg"
              alt="Recycling bins in a sunny neighborhood park"
              fill
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover object-center transition-transform duration-500 ease-out hover:scale-[1.02]"
            />
          </div>
        </div>

        <div className="mt-14 border-y border-white/15 sm:mt-20">
          {benefits.map((benefit, index) => (
            <article
              key={benefit.title}
              className="group grid grid-cols-[2.5rem_1fr] gap-x-4 gap-y-2 border-t border-white/15 py-6 first:border-t-0 sm:grid-cols-[56px_220px_1fr] sm:items-baseline sm:gap-x-8 lg:grid-cols-[72px_280px_1fr] lg:gap-x-10"
            >
              <span className="font-heading text-sm font-semibold tracking-[0.18em] text-mint/50 transition-colors duration-200 group-hover:text-mint">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="font-heading text-lg font-semibold tracking-tight text-white transition-colors duration-200 group-hover:text-mint sm:text-xl">
                {benefit.title}
              </h3>
              <p className="col-start-2 font-sans text-sm leading-6 text-mint/70 sm:col-start-auto sm:text-[15px] sm:leading-7">
                {benefit.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
