import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { LogoutButton } from "@/components/dashboard/LogoutButton";
import type { UserRole } from "@/lib/roles";

type DashboardUser = {
  name: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  emailVerified?: boolean;
};

type DashboardLink = {
  href: string;
  label: string;
  description: string;
};

export function RoleDashboard({
  heading,
  description,
  user,
  roleLabel,
  links = [],
}: {
  heading: string;
  description: string;
  user: DashboardUser;
  roleLabel: string;
  links?: DashboardLink[];
}) {
  return (
    <main className="flex-1 bg-surface">
      <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-deep-green/15 bg-white p-6 shadow-[0_28px_90px_-40px_rgba(5,46,22,0.35)] sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-2 font-heading text-[11px] font-semibold uppercase tracking-[0.2em] text-forest">
                <span aria-hidden="true" className="h-px w-6 bg-forest" />
                {roleLabel} dashboard
              </p>
              <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-midnight">
                {heading}
              </h1>
              <p className="mt-2 max-w-xl font-sans text-sm leading-6 text-ink/65">
                {description}
              </p>
            </div>

            <LogoutButton />
          </div>

          <dl className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-surface/70 p-4">
              <dt className="font-heading text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Full name
              </dt>
              <dd className="mt-2 text-sm font-semibold text-ink">
                {user.name}
              </dd>
            </div>

            <div className="rounded-xl border border-border bg-surface/70 p-4">
              <dt className="font-heading text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Email address
              </dt>
              <dd className="mt-2 break-all text-sm font-semibold text-ink">
                {user.email}
              </dd>
            </div>

            <div className="rounded-xl border border-border bg-surface/70 p-4">
              <dt className="font-heading text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Phone number
              </dt>
              <dd className="mt-2 text-sm font-semibold text-ink">
                {user.phone}
              </dd>
            </div>

            <div className="rounded-xl border border-border bg-surface/70 p-4">
              <dt className="font-heading text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Role
              </dt>
              <dd className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-ink">
                <ShieldCheck className="size-4 text-forest" />
                {user.role}
              </dd>
            </div>
          </dl>

          {links.length > 0 ? (
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group rounded-xl border border-deep-green/15 bg-mint/20 p-5 transition-colors hover:border-forest/40 hover:bg-mint/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
                >
                  <p className="font-heading text-base font-bold text-midnight">
                    {link.label}
                  </p>
                  <p className="mt-1 font-sans text-sm leading-6 text-ink/65">
                    {link.description}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-forest">
                    Open
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </section>
    </main>
  );
}
