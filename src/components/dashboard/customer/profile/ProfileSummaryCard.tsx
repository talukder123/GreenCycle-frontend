import {
  CheckCircle2,
  Mail,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { ProfileAvatar } from "@/components/dashboard/customer/profile/ProfileAvatar";
import type { UserProfile } from "@/lib/profile";

const labelClasses =
  "font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/45";

export function ProfileSummaryCard({
  profile,
  roleLabel = "Customer",
  showAccountHints = true,
}: {
  profile: UserProfile;
  roleLabel?: string;
  showAccountHints?: boolean;
}) {
  return (
    <section
      aria-labelledby="profile-summary-heading"
      className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col items-center text-center">
        <ProfileAvatar
          src={profile.image}
          name={profile.name}
          className="size-24"
        />
        <h2
          id="profile-summary-heading"
          className="mt-4 font-heading text-xl font-bold tracking-tight text-midnight"
        >
          {profile.name || roleLabel}
        </h2>

        <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-forest/20 bg-mint/30 px-2 py-1 font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-deep-green">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            {roleLabel}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-heading text-[11px] font-semibold uppercase tracking-[0.12em] ${
              profile.emailVerified
                ? "border-forest/20 bg-mint/30 text-deep-green"
                : "border-border bg-slate-50 text-ink/60"
            }`}
          >
            <CheckCircle2 className="size-3.5" aria-hidden="true" />
            {profile.emailVerified
              ? "Email verified"
              : "Email not verified"}
          </span>
        </div>
      </div>

      <dl className="mt-6 space-y-4 border-t border-border pt-5">
        <div className="flex items-start gap-3">
          <Mail
            className="mt-0.5 size-4 shrink-0 text-forest"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <dt className={labelClasses}>Email Address</dt>
            <dd className="mt-0.5 break-all font-sans text-sm text-ink/75">
              {profile.email || "—"}
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Phone
            className="mt-0.5 size-4 shrink-0 text-forest"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <dt className={labelClasses}>Phone Number</dt>
            <dd className="mt-0.5 break-all font-sans text-sm text-ink/75">
              {profile.phone || "—"}
            </dd>
          </div>
        </div>
      </dl>

      {showAccountHints ? (
        <p className="mt-5 rounded-md border border-border bg-slate-50 px-3 py-2 font-sans text-xs leading-5 text-ink/55">
          Email address and role are managed by GreenCycle and cannot be
          changed here.
        </p>
      ) : null}
    </section>
  );
}
