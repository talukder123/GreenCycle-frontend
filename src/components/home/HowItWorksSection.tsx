type Step = {
  number: string;
  title: string;
  description: string;
};

const steps: Step[] = [
  {
    number: "01",
    title: "Request a Pickup",
    description:
      "Customers submit a waste collection request by selecting waste categories, quantities, and pickup details.",
  },
  {
    number: "02",
    title: "Admin Approval",
    description:
      "The Admin reviews the submitted request and approves it for collection.",
  },
  {
    number: "03",
    title: "Collection",
    description:
      "An assigned Operator schedules and collects the waste, recording the actual weight.",
  },
  {
    number: "04",
    title: "Secure Payment",
    description:
      "After collection, customers complete payment based on the final calculated collection charge.",
  },
  {
    number: "05",
    title: "Recycling & Processing",
    description:
      "Once payment is complete, collected waste is sorted and processed for responsible recycling.",
  },
];

export function HowItWorksSection() {
  return (
    <section className="relative w-full border-t border-deep-green/10 bg-slate-50 py-16 sm:py-20 lg:py-28">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-heading text-xs font-semibold uppercase tracking-[0.2em] text-forest">
            How It Works
          </p>
          <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight text-midnight sm:text-4xl lg:text-5xl">
            From Waste to Worth.
          </h2>
          <p className="mt-4 font-sans text-base leading-7 text-ink/70">
            A simple journey towards a cleaner, more sustainable environment.
          </p>
        </div>

        <div className="relative mt-12 sm:mt-16 md:mt-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 top-[7px] hidden h-px bg-forest/20 md:block"
          />

          <ol className="space-y-10 border-l border-forest/20 pl-6 sm:pl-8 md:grid md:grid-cols-5 md:gap-6 md:space-y-0 md:border-l-0 md:pl-0 lg:gap-10">
            {steps.map((step) => (
              <li key={step.number} className="group relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[31px] top-0 h-3.5 w-3.5 rounded-full border-2 border-forest bg-slate-50 transition-colors duration-300 group-hover:bg-forest sm:-left-[39px] md:static md:block"
                />

                <span className="mt-5 block font-heading text-4xl font-bold tracking-tight text-deep-green transition-colors duration-300 group-hover:text-forest sm:text-5xl md:mt-6 xl:text-6xl">
                  {step.number}
                </span>

                <h3 className="mt-3 font-heading text-lg font-bold tracking-tight text-midnight sm:mt-4 sm:text-xl">
                  {step.title}
                </h3>
                <p className="mt-2 font-sans text-sm leading-6 text-ink/70">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
