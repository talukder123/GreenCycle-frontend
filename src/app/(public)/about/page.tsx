import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "About Us | GreenCycle",
  description: "Our story, mission and commitment to a cleaner, sustainable future.",
};

const values = [
  {
    title: "Sustainability",
    text: "We choose what protects nature today and keeps it liveable for those who come after us.",
  },
  {
    title: "Responsibility",
    text: "Waste does not disappear when we throw it away. We take ownership of where it goes.",
  },
  {
    title: "Community",
    text: "Clean surroundings are built together, by households, neighbourhoods and businesses.",
  },
  {
    title: "Circular Thinking",
    text: "What one person discards can become a resource again through reuse and recycling.",
  },
];

const commitments = [
  "Encouraging responsible waste management",
  "Growing awareness about recycling",
  "Helping sustainable habits take root",
  "Inspiring everyone to protect the environment",
];

const contacts = [
  { label: "Email", value: "info@greencycle.com", href: "mailto:info@greencycle.com" },
  { label: "Phone", value: "01700000000", href: "tel:+8801700000000" },
  { label: "Address", value: "Gazipur, Dhaka, Bangladesh" },
  { label: "Office hours", value: "Sunday to Thursday, 9 AM to 6 PM" },
];

const sectionHeading =
  "font-heading text-4xl font-bold leading-[1.02] tracking-[-0.02em] sm:text-5xl lg:text-6xl";

const rowNumber =
  "font-heading text-sm font-semibold tracking-[0.18em]";

const ctaButton =
  "inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-none border border-mint bg-mint px-7 font-heading text-xs font-semibold uppercase tracking-[0.2em] text-midnight transition-colors duration-200 hover:bg-transparent hover:text-mint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint focus-visible:ring-offset-2 focus-visible:ring-offset-midnight sm:h-14 sm:px-8 sm:text-sm";

export default function AboutPage() {
  return (
    <main className="bg-white text-ink">
      {/* Hero */}
      <section className="relative isolate flex min-h-[78svh] items-end overflow-hidden bg-midnight lg:min-h-[86svh]">
        <Image
          src="/images/about/about-hero.png"
          alt="A globe resting in green moss, surrounded by paper figures holding hands and young plants"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-t from-midnight/95 via-midnight/65 to-midnight/25 lg:bg-linear-to-r lg:from-midnight/95 lg:via-midnight/70 lg:to-midnight/10"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8 lg:pb-24 lg:pt-32">
          <div className="max-w-2xl">
            <h1 className="font-heading text-[clamp(2.5rem,6.5vw,5.5rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.03em] text-white">
              A Greener Tomorrow{" "}
              <span className="text-mint">Begins Today.</span>
            </h1>
            <p className="mt-7 max-w-xl font-sans text-base leading-7 text-white/80 sm:text-lg sm:leading-8">
              GreenCycle works towards a cleaner, more sustainable future,
              starting with how we care for what we throw away.
            </p>
            <Link href="/services" className={`${ctaButton} mt-10`}>
              Explore Our Services
              <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 01 — Our Story */}
      <section className="bg-white">
        <div className="mx-auto grid w-full max-w-7xl gap-12 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-12 lg:items-center lg:gap-16 lg:px-8 lg:py-32">
          <div className="lg:col-span-5">
            <h2 className={`${sectionHeading} text-midnight`}>
              Our Story
            </h2>
            <div className="mt-8 space-y-5 font-sans text-base leading-7 text-ink/70 sm:text-lg sm:leading-8">
              <p>
                GreenCycle began with a simple thought: the waste we ignore does
                not go away. It collects in our streets, drains, rivers and
                soil.
              </p>
              <p>
                Managing it responsibly starts with awareness. When people
                understand what pollution costs, small daily choices begin to
                change. Our identity grows from that belief and from the goal of
                a greener future.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative aspect-[3/2] w-full overflow-hidden bg-midnight">
              <Image
                src="/images/about/about-story.png"
                alt="Volunteers placing a plastic bottle into a green recycling bin outdoors"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover object-center"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 02 — Mission & Vision */}
      <section className="bg-deep-green text-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-32">
          <div className="grid gap-10 md:grid-cols-2 md:gap-0">
            <div className="md:pr-10 lg:pr-16">
              <h2 className={`${sectionHeading} text-white`}>Our Mission</h2>
              <p className="mt-6 max-w-md font-sans text-base leading-7 text-mint/80 sm:text-lg sm:leading-8">
                To promote responsible waste management and spread recycling
                awareness.
              </p>
            </div>

            <div className="border-t border-mint/20 pt-10 md:border-l md:border-t-0 md:pl-10 md:pt-0 lg:pl-16">
              <h2 className={`${sectionHeading} text-white`}>Our Vision</h2>
              <p className="mt-6 max-w-md font-sans text-base leading-7 text-mint/80 sm:text-lg sm:leading-8">
                A future where sustainability is a natural part of everyday
                life.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 03 — What We Believe */}
      <section className="bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-32">
          <h2 className={`max-w-2xl ${sectionHeading} text-midnight`}>
            What We Believe
          </h2>

          <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-16">
            <div className="relative aspect-[16/9] w-full overflow-hidden lg:col-span-7">
              <Image
                src="/images/about/about-comittment.png"
                alt="A hand shaking a hand formed from green leaves"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover object-center"
              />
            </div>

            <div className="lg:col-span-5">
              <div className="border-t border-deep-green/10">
                {values.map((value, index) => (
                  <article
                    key={value.title}
                    className="grid grid-cols-[2.5rem_1fr] gap-4 border-b border-deep-green/10 py-6 sm:grid-cols-[3rem_1fr] sm:gap-6"
                  >
                    <span className={`${rowNumber} text-forest/60`}>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="font-heading text-lg font-bold tracking-tight text-midnight sm:text-xl">
                        {value.title}
                      </h3>
                      <p className="mt-2 font-sans text-sm leading-6 text-ink/70 sm:text-[15px] sm:leading-7">
                        {value.text}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 04 — Environmental Commitment */}
      <section className="bg-mint">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:py-32">
          <div className="lg:col-span-5">
            <h2 className={`${sectionHeading} text-midnight`}>
              Our Environmental Commitment
            </h2>
          </div>

          <div className="lg:col-span-7">
            <ol className="border-t border-midnight/20">
              {commitments.map((commitment, index) => (
                <li
                  key={commitment}
                  className="grid grid-cols-[2.5rem_1fr] items-baseline gap-4 border-b border-midnight/20 py-6 sm:grid-cols-[3rem_1fr] sm:gap-6"
                >
                  <span className={`${rowNumber} text-deep-green/70`}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="font-heading text-lg font-semibold tracking-tight text-midnight sm:text-xl">
                    {commitment}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-midnight text-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-32">
          <h2 className="max-w-4xl font-heading text-[clamp(2.25rem,5.5vw,4.5rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.03em] text-white">
            A Better Environment <span className="text-mint">Starts With Us.</span>
          </h2>

          <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <p className="max-w-xl font-sans text-base leading-7 text-mint/80 sm:text-lg sm:leading-8">
              Every mindful choice counts. Let us begin where we are, with what
              we have.
            </p>
            <Link href="/services" className={ctaButton}>
              Explore Our Services
              <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 05 — Contact: footer link -> /about#contact */}
      <section id="contact" className="scroll-mt-24 bg-white">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:py-32">
          <div className="lg:col-span-5">
            <h2 className={`${sectionHeading} text-midnight`}>
              Stay with us
            </h2>
            <p className="mt-6 max-w-md font-sans text-base leading-7 text-ink/70 sm:text-lg sm:leading-8">
              Have a question or an idea for a cleaner community? Reach out, we
              would love to hear from you.
            </p>
          </div>

          <div className="lg:col-span-7">
            <dl className="border-t-2 border-midnight">
              {contacts.map((contact) => (
                <div
                  key={contact.label}
                  className="grid gap-1 border-b border-deep-green/10 py-5 sm:grid-cols-[10rem_1fr] sm:items-baseline sm:gap-6"
                >
                  <dt className="font-heading text-xs font-semibold uppercase tracking-[0.18em] text-ink/50">
                    {contact.label}
                  </dt>
                  <dd className="font-sans text-lg font-medium text-midnight">
                    {contact.href ? (
                      <a
                        href={contact.href}
                        className="text-deep-green underline-offset-4 transition-colors duration-200 hover:text-forest hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-white"
                      >
                        {contact.value}
                      </a>
                    ) : (
                      contact.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </main>
  );
}
