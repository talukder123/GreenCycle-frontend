import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { UserProfileView } from "@/components/dashboard/UserProfileView";
import { requireRole } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "My Profile",
  description:
    "View and update your GreenCycle operator profile information.",
};

export default async function OperatorProfilePage() {
  await requireRole("operator");

  return (
    <div className="flex-1 bg-slate-50">
      <section className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <Link
          href="/operator/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest underline-offset-4 hover:text-deep-green hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Operator Dashboard
        </Link>

        <div className="mt-4">
          <p className="inline-flex items-center gap-2 font-heading text-[11px] font-semibold uppercase tracking-[0.2em] text-forest">
            <span aria-hidden="true" className="h-px w-6 bg-forest" />
            Operator dashboard
          </p>
          <h1 className="mt-3 font-heading text-2xl font-bold tracking-tight text-midnight sm:text-3xl">
            My Profile
          </h1>
          <p className="mt-2 max-w-2xl font-sans text-sm leading-6 text-ink/65">
            View your account details and keep your contact information
            up to date.
          </p>
        </div>

        <UserProfileView roleLabel="Operator" />
      </section>
    </div>
  );
}
