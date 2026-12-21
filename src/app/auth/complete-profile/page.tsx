import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthBrandPanel } from "@/components/auth/AuthBrandPanel";
import { CompleteProfileForm } from "@/components/auth/CompleteProfileForm";
import { getServerSession } from "@/lib/auth-server";
import {
  getDashboardPath,
  hasPhoneNumber,
  normalizeRole,
} from "@/lib/roles";

export const metadata: Metadata = {
  title: "Complete Your Profile",
  description:
    "Add your phone number to finish setting up your GreenCycle account.",
};

export default async function CompleteProfilePage() {
  const session = await getServerSession();

  if (!session) {
    redirect("/login");
  }

  const role = normalizeRole(session.user.role);

  if (hasPhoneNumber(session.user.phone)) {
    redirect(getDashboardPath(role));
  }

  return (
    <main className="flex-1 bg-surface">
      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <div className="grid overflow-hidden rounded-2xl border border-deep-green/15 bg-white shadow-[0_28px_90px_-40px_rgba(5,46,22,0.45)] lg:grid-cols-[1.02fr_0.98fr]">
          <AuthBrandPanel
            eyebrow="Profile completion"
            heading={
              <>
                Almost <span className="text-mint">There</span>.
              </>
            }
            description="We just need your phone number so pickups and updates reach you without a hitch."
          />

          <div className="flex items-center justify-center px-5 py-10 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
            <CompleteProfileForm
              name={session.user.name}
              email={session.user.email}
              role={role}
            />
          </div>
        </div>
      </section>
    </main>
  );
}
