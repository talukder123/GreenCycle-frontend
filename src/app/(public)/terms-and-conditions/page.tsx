import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms and Conditions | GreenCycle",
  description:
    "Terms and conditions governing the use of GreenCycle's waste collection and recycling platform.",
};

type TermsSection = {
  id: string;
  number: string;
  title: string;
  paragraphs: readonly string[];
  items?: readonly string[];
};

const LAST_UPDATED = "December 27, 2026";

const CONTACTS = [
  {
    label: "Email",
    value: "info@greencycle.com",
    href: "mailto:info@greencycle.com",
  },
  {
    label: "Phone",
    value: "+880 17 99 009900",
    href: "tel:+8801799009900",
  },
  {
    label: "Location",
    value: "Gazipur, Dhaka, Bangladesh",
  },
] as const;

const TERMS_SECTIONS: readonly TermsSection[] = [
  {
    id: "introduction-and-acceptance",
    number: "01",
    title: "Introduction and Acceptance of Terms",
    paragraphs: [
      "These Terms and Conditions govern access to and use of the GreenCycle website, dashboards, and waste collection services. They apply to customers, operators, administrators, and visitors who use the platform.",
      "By creating an account, submitting a collection request, or continuing to use GreenCycle, you confirm that you have read and agree to these terms and to applicable laws. If you do not agree with these terms, please do not use the platform.",
    ],
  },
  {
    id: "about-greencycle",
    number: "02",
    title: "About GreenCycle",
    paragraphs: [
      "GreenCycle is a waste collection and recycling platform that connects customers with collection services managed by GreenCycle administrators and operators.",
      "Customers can submit collection requests, track request progress, make payments, and view recycling information. Operators manage assigned pickups, record collected weights, and document sorting and recycling details. Administrators manage waste categories, service areas, operators, recycling centres, and collection requests.",
    ],
  },
  {
    id: "user-accounts-and-responsibilities",
    number: "03",
    title: "User Accounts and Responsibilities",
    paragraphs: [
      "You are responsible for providing accurate account information and keeping your login credentials confidential. Do not share your credentials or allow another person to access your account.",
      "If you believe your account has been accessed without authorization, contact GreenCycle promptly so the account can be reviewed.",
      "Customer accounts can be created through public registration. Operator accounts are created and managed by administrators, and account roles and access permissions are controlled by GreenCycle. You are responsible for activity carried out through your account to the extent permitted by law.",
    ],
  },
  {
    id: "waste-collection-requests",
    number: "04",
    title: "Waste Collection Requests",
    paragraphs: [
      "Customers submit collection requests by selecting one or more active waste categories, entering estimated quantities, and providing pickup details such as address, service area, preferred date, and preferred time slot.",
      "Submitting a request does not guarantee that it will be accepted or collected at a specific time. Administrators review requests and may approve, reject, or assign them to an operator. Only active categories and service areas are offered for new requests.",
      "You must provide accurate information and request collection only for waste that falls within the available categories and applicable laws. Estimated weights are used to calculate an estimate and may differ from the quantities collected.",
    ],
  },
  {
    id: "collection-weighing-and-pricing",
    number: "05",
    title: "Collection, Weighing and Pricing",
    paragraphs: [
      "Only the operator assigned to a request can schedule its pickup and record the actual collected weights after collection.",
      "The estimated fee is calculated from the estimated weights and the category prices shown when the request is created. It is an estimate only and is not the final charge.",
      "The final fee is calculated by GreenCycle from the actual collected weight recorded for each category multiplied by the price per kilogram saved with the request at the time it was submitted. Because prices are saved with the request, later changes to category prices do not change the saved rate for that request.",
      "Actual weights are required for every selected category before the request moves to payment. The final fee is displayed on the request after collection is recorded.",
    ],
  },
  {
    id: "payments-and-refunds",
    number: "06",
    title: "Payments and Refunds",
    paragraphs: [
      "Final fees are paid through the payment provider integrated with GreenCycle. Card details are handled by the payment provider and should not be sent to GreenCycle through the platform or support channels.",
      "A payment is treated as completed only after GreenCycle verifies the payment with the payment provider. A browser redirect or success page alone does not confirm payment; the verified status shown on the platform is authoritative.",
      "If a payment attempt fails or is cancelled, it may be retried while the request remains eligible for payment. GreenCycle is designed to prevent duplicate successful payments for the same request.",
      "GreenCycle does not process automatic refunds through the platform. If you believe a payment was made incorrectly or want to ask about a refund, contact us with the request number and payment reference. Refund requests are reviewed case by case, and any approved refund would be processed through the original payment provider.",
    ],
  },
  {
    id: "cancellation-and-rejection",
    number: "07",
    title: "Cancellation and Rejection",
    paragraphs: [
      "Customers may cancel their own request while it is in the requested, approved, or scheduled stage before collection is recorded. Once collection begins or is recorded, cancellation through the platform is no longer available.",
      "Administrators may reject a request before collection and provide a reason. The rejection reason is shown on the request details.",
      "Cancelled or rejected requests do not continue through collection, payment, or recycling. If collection is still needed, a new request must be submitted.",
    ],
  },
  {
    id: "prohibited-activities",
    number: "08",
    title: "Prohibited Activities",
    paragraphs: [
      "You must not misuse GreenCycle or interfere with its operation, security, or other users. The following activities are prohibited:",
    ],
    items: [
      "Providing false, misleading, or unauthorized information in an account or collection request.",
      "Requesting collection for waste you are not authorized to dispose of or for unlawful purposes.",
      "Attempting to access another user's account, request, payment, or restricted area of the platform.",
      "Bypassing authentication, role restrictions, validation, rate limits, or other security controls.",
      "Uploading unlawful, harmful, or misleading images or content.",
      "Abusing the assistant, upload, payment, or notification features, or placing unreasonable automated load on the service.",
    ],
  },
  {
    id: "service-availability",
    number: "09",
    title: "Service Availability",
    paragraphs: [
      "GreenCycle aims to keep the platform available and reliable, but access may be interrupted by maintenance, updates, network issues, third-party service failures, or events beyond reasonable control.",
      "Features, available categories, service areas, fees, and collection availability may change over time. GreenCycle does not guarantee uninterrupted or error-free operation, or that a request will be accepted or completed within a specific time.",
    ],
  },
  {
    id: "limitation-of-liability",
    number: "10",
    title: "Limitation of Liability",
    paragraphs: [
      "To the maximum extent permitted by applicable law, GreenCycle is not liable for indirect, incidental, special, consequential, or punitive damages, or for losses of profits, data, or goodwill arising from the use of or inability to use the platform.",
      "You are responsible for the accuracy of information you submit and for ensuring that waste you request for collection is lawful and eligible for the selected services.",
      "Nothing in these terms excludes or limits liability that cannot be excluded or limited under applicable law.",
    ],
  },
  {
    id: "changes-to-terms",
    number: "11",
    title: "Changes to Terms",
    paragraphs: [
      "GreenCycle may update these terms to reflect changes to the platform, legal or regulatory requirements, or operational practices. Updated terms will be published on this page with a revised last updated date.",
      "Continued use of the platform after updated terms are posted constitutes acceptance of the updated terms to the extent permitted by law. If you do not agree with an update, you should stop using the platform.",
    ],
  },
  {
    id: "contact-information",
    number: "12",
    title: "Contact Information",
    paragraphs: [
      "If you have questions about these Terms and Conditions or need help with a GreenCycle request or payment, contact us using the details below.",
    ],
  },
];

export default function TermsAndConditionsPage() {
  return (
    <main className="bg-white text-ink">
      <section className="border-b border-mint/15 bg-midnight text-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="max-w-4xl">
            <h1 className="font-heading text-[clamp(2.5rem,7vw,5.25rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.03em] text-white">
              Terms &amp; <span className="text-mint">Conditions</span>
            </h1>
            <p className="mt-6 max-w-2xl font-sans text-base leading-7 text-mint/80 sm:text-lg sm:leading-8">
              These terms explain how GreenCycle&apos;s platform works, what
              you can expect when using it, and the responsibilities that come
              with collection requests, payments, and recycling records.
            </p>
            <p className="mt-5 font-heading text-xs font-semibold uppercase tracking-[0.16em] text-mint/65">
              Last updated: {LAST_UPDATED}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-16 lg:px-8 lg:py-24">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <nav aria-label="Terms and conditions sections">
              <p className="font-heading text-xs font-semibold uppercase tracking-[0.16em] text-ink/45">
                On this page
              </p>
              <ol className="mt-4 border-t border-deep-green/15">
                {TERMS_SECTIONS.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-2 border-b border-deep-green/10 py-2.5 font-sans text-sm leading-5 text-ink/70 transition-colors duration-200 hover:text-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none"
                    >
                      <span className="font-heading text-[11px] font-semibold tracking-[0.12em] text-forest/60">
                        {section.number}
                      </span>
                      <span>{section.title}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>

          <div className="min-w-0">
            <div className="border-t-2 border-midnight">
              {TERMS_SECTIONS.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  className="scroll-mt-24 border-b border-deep-green/10 py-9 first:pt-8 sm:py-11"
                >
                  <div className="grid gap-3 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-6">
                    <span className="font-heading text-sm font-semibold tracking-[0.18em] text-forest/60">
                      {section.number}
                    </span>
                    <div>
                      <h2 className="font-heading text-2xl font-bold tracking-tight text-midnight sm:text-3xl">
                        {section.title}
                      </h2>

                      <div className="mt-4 space-y-4 font-sans text-sm leading-7 text-ink/70 sm:text-base sm:leading-8">
                        {section.paragraphs.map((paragraph) => (
                          <p key={paragraph}>{paragraph}</p>
                        ))}

                        {section.items ? (
                          <ul className="list-disc space-y-2 pl-5 marker:text-forest">
                            {section.items.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        ) : null}
                      </div>

                      {section.id === "contact-information" ? (
                        <dl className="mt-6 border-t border-midnight">
                          {CONTACTS.map((contact) => (
                            <div
                              key={contact.label}
                              className="grid gap-1 border-b border-deep-green/10 py-4 sm:grid-cols-[8rem_minmax(0,1fr)] sm:items-baseline sm:gap-6"
                            >
                              <dt className="font-heading text-xs font-semibold uppercase tracking-[0.16em] text-ink/50">
                                {contact.label}
                              </dt>
                              <dd className="font-sans text-base font-medium text-midnight">
                                {"href" in contact ? (
                                  <a
                                    href={contact.href}
                                    className="text-deep-green underline-offset-4 transition-colors duration-200 hover:text-forest hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none"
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
                      ) : null}
                    </div>
                  </div>
                </section>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
