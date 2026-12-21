import type { Metadata } from "next";
import { AuthBrandPanel } from "@/components/auth/AuthBrandPanel";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in to your GreenCycle account to manage waste pickups, payments, and recycling.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="flex-1 bg-surface">
      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <div className="grid overflow-hidden rounded-2xl border border-deep-green/15 bg-white shadow-[0_28px_90px_-40px_rgba(5,46,22,0.45)] lg:grid-cols-[1.02fr_0.98fr]">
          <AuthBrandPanel
            eyebrow="Welcome back"
            heading={
              <>
                Pick Up Where You{" "}
                <span className="text-mint">Left Off</span>.
              </>
            }
            description="Sign in to track your pickups, manage requests, and keep recycling part of your routine."
          />

          <div className="flex items-center justify-center px-5 py-10 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
            <LoginForm initialError={params.error} />
          </div>
        </div>
      </section>
    </main>
  );
}
