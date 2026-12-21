import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { CreateOperatorForm } from "@/components/admin/CreateOperatorForm";
import { requireRole } from "@/lib/auth-server";
import { listOperators, type SafeUser } from "@/lib/users";

export const metadata: Metadata = {
  title: "Manage Operators",
};

function formatCreatedAt(value?: Date): string {
  if (!value) return "—";

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(date);
}

export default async function AdminOperatorsPage() {
  await requireRole("admin");

  let operators: SafeUser[] = [];
  let loadFailed = false;

  try {
    operators = await listOperators();
  } catch (error) {
    console.error("Failed to load operators:", error);
    loadFailed = true;
  }

  return (
    <main className="flex-1 bg-surface">
      <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest underline-offset-4 hover:underline"
          >
            <ArrowLeft className="size-4" />
            Back to Admin Dashboard
          </Link>
          <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-midnight">
            Manage Operators
          </h1>
          <p className="mt-2 max-w-2xl font-sans text-sm leading-6 text-ink/65">
            Only authenticated Admin users can create Operator accounts. Every
            account created here receives the Operator role on the server.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="rounded-2xl border border-deep-green/15 bg-white p-6 shadow-[0_28px_90px_-40px_rgba(5,46,22,0.35)] sm:p-8">
            <h2 className="font-heading text-lg font-bold text-midnight">
              Create Operator Account
            </h2>
            <p className="mt-1 mb-5 font-sans text-sm leading-6 text-ink/60">
              Provide the operator&apos;s details and a temporary password.
            </p>
            <CreateOperatorForm />
          </div>

          <div className="rounded-2xl border border-deep-green/15 bg-white p-6 shadow-[0_28px_90px_-40px_rgba(5,46,22,0.35)] sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-heading text-lg font-bold text-midnight">
                Operator Accounts
              </h2>
              <span className="rounded-md border border-forest/20 bg-mint/30 px-2.5 py-1 font-heading text-xs font-semibold text-deep-green">
                {operators.length}
              </span>
            </div>

            {loadFailed ? (
              <p className="mt-5 rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
                We could not load the operator accounts right now. Please
                refresh the page to try again.
              </p>
            ) : operators.length === 0 ? (
              <p className="mt-5 rounded-xl border border-border bg-surface/70 p-4 text-sm text-ink/65">
                No Operator accounts have been created yet.
              </p>
            ) : (
              <ul className="mt-5 space-y-3">
                {operators.map((operator) => (
                  <li
                    key={operator.id}
                    className="rounded-xl border border-border bg-surface/70 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-ink">
                          {operator.name}
                        </p>
                        <p className="mt-0.5 break-all text-xs text-ink/60">
                          {operator.email}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-md border border-forest/20 bg-mint/30 px-2 py-1 font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-deep-green">
                        <ShieldCheck className="size-3.5" />
                        {operator.role}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-ink/60">
                      <span>Phone: {operator.phone || "—"}</span>
                      <span>
                        Created: {formatCreatedAt(operator.createdAt)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
