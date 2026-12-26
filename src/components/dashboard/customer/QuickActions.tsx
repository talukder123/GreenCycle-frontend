import Link from "next/link";
import {
  ArrowRight,
  ClipboardList,
  CreditCard,
  PackagePlus,
  UserRound,
  type LucideIcon,
} from "lucide-react";

type QuickAction = {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

const QUICK_ACTIONS: readonly QuickAction[] = [
  {
    href: "/dashboard/request-pickup",
    title: "Request Waste Pickup",
    description: "Submit a new collection request",
    icon: PackagePlus,
  },
  {
    href: "/dashboard/requests",
    title: "View My Requests",
    description: "Track and manage collection requests",
    icon: ClipboardList,
  },
  {
    href: "/dashboard/payments",
    title: "View Payments",
    description: "Review payment history and receipts",
    icon: CreditCard,
  },
  {
    href: "/dashboard/profile",
    title: "Update Profile",
    description: "Keep your contact details up to date",
    icon: UserRound,
  },
];

export function QuickActions({ className = "" }: { className?: string }) {
  return (
    <section
      aria-labelledby="quick-actions-heading"
      className={`rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm ${className}`}
    >
      <div>
        <h2
          id="quick-actions-heading"
          className="font-heading text-lg font-bold tracking-tight text-midnight"
        >
          Quick Actions
        </h2>
        <p className="mt-1 font-sans text-sm leading-6 text-ink/60">
          Shortcuts to your most-used workspace pages.
        </p>
      </div>

      <ul className="mt-4 space-y-2">
        {QUICK_ACTIONS.map((action) => {
          const Icon = action.icon;

          return (
            <li key={action.href}>
              <Link
                href={action.href}
                className="group flex items-center justify-between gap-3 rounded-md border border-border bg-slate-50 px-3.5 py-3 transition-colors duration-200 hover:border-forest/30 hover:bg-mint/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex size-9 shrink-0 items-center justify-center rounded-md bg-mint/30 text-forest"
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-heading text-sm font-semibold text-midnight">
                      {action.title}
                    </span>
                    <span className="mt-0.5 block font-sans text-xs leading-5 text-ink/55">
                      {action.description}
                    </span>
                  </span>
                </span>
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 shrink-0 text-forest motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:translate-x-0.5 motion-reduce:transition-none"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
