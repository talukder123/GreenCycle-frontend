import type { Metadata } from "next";
import { AuthBrandPanel } from "@/components/auth/AuthBrandPanel";
import { SignUpForm } from "@/components/auth/SignUpForm";

export const metadata: Metadata = {
  title: "Create Your Account",
  description:
    "Create your GreenCycle customer account and make responsible waste management part of everyday life.",
};

export default function RegisterPage() {
  return (
    <main className="flex-1 bg-surface">
      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <div className="grid overflow-hidden rounded-2xl border border-deep-green/15 bg-white shadow-[0_28px_90px_-40px_rgba(5,46,22,0.45)] lg:grid-cols-[1.02fr_0.98fr]">
          <AuthBrandPanel
            heading={
              <>
                A Cleaner{" "}
                <span className="text-mint">Tomorrow</span> Starts With
                You.
              </>
            }
            description="Join GreenCycle and make responsible waste management part of everyday life."
          />

          <div className="flex items-center justify-center px-5 py-10 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
            <SignUpForm />
          </div>
        </div>
      </section>
    </main>
  );
}
