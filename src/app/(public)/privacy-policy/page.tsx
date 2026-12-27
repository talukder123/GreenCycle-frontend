import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | GreenCycle",
  description:
    "How GreenCycle collects, uses, stores, and shares information through its waste collection and recycling platform.",
};

const LAST_UPDATED = "December 27, 2026";

const linkClasses =
  "text-deep-green underline-offset-4 transition-colors duration-200 hover:text-forest hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none";

export default function PrivacyPolicyPage() {
  return (
    <main className="bg-white text-ink">
      <section className="border-b border-mint/15 bg-midnight text-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="max-w-4xl">
            <h1 className="font-heading text-[clamp(2.5rem,7vw,5.25rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.03em] text-white">
              Privacy <span className="text-mint">Policy</span>
            </h1>
            <p className="mt-6 max-w-2xl font-sans text-base leading-7 text-mint/80 sm:text-lg sm:leading-8">
              A concise overview of how GreenCycle handles information across
              accounts, collection requests, payments, uploads, and the AI
              assistant.
            </p>
            <p className="mt-5 font-heading text-xs font-semibold uppercase tracking-[0.16em] text-mint/65">
              Last updated: {LAST_UPDATED}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
          <div className="border-t-2 border-midnight">
            <section
              id="privacy-overview"
              className="scroll-mt-24 border-b border-deep-green/10 py-10 first:pt-8 sm:py-12"
            >
              <div className="grid gap-3 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-6">
                <span className="font-heading text-sm font-semibold tracking-[0.18em] text-forest/60">
                  01
                </span>
                <div>
                  <h2 className="font-heading text-2xl font-bold tracking-tight text-midnight sm:text-3xl">
                    Privacy Overview
                  </h2>
                  <div className="mt-4 space-y-4 font-sans text-sm leading-7 text-ink/70 sm:text-base sm:leading-8">
                    <p>
                      GreenCycle collects the information needed to operate your
                      account and collection requests, including your name,
                      email, phone number, optional profile image, selected
                      categories, estimated and actual weights, pickup details,
                      fees, payment references, uploaded image URLs,
                      notifications, and authentication data. Card details are
                      handled by Stripe and are not stored by GreenCycle.
                      Customer-facing recycling summaries do not display
                      recycling-center identities.
                    </p>
                    <p>
                      Information is used to manage requests, coordinate
                      pickups and recycling, calculate fees, process payments,
                      send notifications, provide the AI assistant with public
                      category and service-area context, and enforce
                      role-based access. Data is stored in our MongoDB database
                      and shared with the services that support the platform:
                      Google for sign-in and Gemini AI responses, Stripe for
                      payments, and ImgBB for image hosting. GreenCycle does
                      not sell personal information. Records are retained as
                      needed for request history, payments, and platform
                      integrity; the platform currently has no self-service
                      account deletion or automatic purge. Sessions use Better
                      Auth cookies and short-lived in-memory tokens, plus a
                      sidebar preference cookie; GreenCycle does not use
                      advertising or analytics trackers. Requests to access,
                      correct, or delete data can be sent using the contact
                      details below.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section
              id="contact-information"
              className="scroll-mt-24 border-b border-deep-green/10 py-10 sm:py-12"
            >
              <div className="grid gap-3 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-6">
                <span className="font-heading text-sm font-semibold tracking-[0.18em] text-forest/60">
                  02
                </span>
                <div>
                  <h2 className="font-heading text-2xl font-bold tracking-tight text-midnight sm:text-3xl">
                    Contact Information
                  </h2>
                  <p className="mt-4 font-sans text-sm leading-7 text-ink/70 sm:text-base sm:leading-8">
                    Questions about this Privacy Policy or your information can
                    be sent to{" "}
                    <a
                      href="mailto:info@greencycle.com"
                      className={linkClasses}
                    >
                      info@greencycle.com
                    </a>{" "}
                    or{" "}
                    <a
                      href="tel:+8801799009900"
                      className={linkClasses}
                    >
                      +880 17 99 009900
                    </a>
                    . Our location is Gazipur, Dhaka, Bangladesh.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}
