"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, LoaderCircle, LogOut, Phone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signOut, updateUser } from "@/lib/auth-client";
import { clearAccessTokenCache } from "@/lib/api/auth-token";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { getDashboardPath } from "@/lib/roles";
import { validatePhone } from "@/lib/validation";
import { cn } from "@/lib/utils";

const inputClasses =
  "h-11 rounded-lg border-border bg-surface/70 pl-10 text-sm shadow-xs placeholder:text-muted-foreground/70 focus-visible:border-forest/60 focus-visible:ring-forest/15";

export function CompleteProfileForm({
  name,
  email,
  role,
}: {
  name: string;
  email: string;
  role: string;
}) {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [touched, setTouched] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const nextPhone = event.target.value;
    setPhone(nextPhone);

    if (touched) {
      setError(validatePhone(nextPhone));
    }
  }

  function handleBlur() {
    setTouched(true);
    setError(validatePhone(phone));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || isSigningOut) return;

    setTouched(true);
    const phoneError = validatePhone(phone);
    setError(phoneError);

    if (phoneError) {
      toast.error("Phone number required", {
        description: phoneError,
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const { error: updateError } = await updateUser({
        phone: phone.trim(),
      });

      if (updateError) {
        toast.error("Could not save your profile", {
          description: getAuthErrorMessage(
            updateError,
            "Please try saving your phone number again."
          ),
        });
        return;
      }

      toast.success("Profile completed", {
        description: "Your phone number has been saved.",
      });

      router.push(getDashboardPath(role));
      router.refresh();
    } catch (updateError) {
      toast.error("Could not save your profile", {
        description: getAuthErrorMessage(
          updateError,
          "Please try saving your phone number again."
        ),
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSignOut() {
    if (isSubmitting || isSigningOut) return;
    setIsSigningOut(true);

    try {
      const { error: signOutError } = await signOut();
      if (signOutError) {
        toast.error("Sign-out failed", {
          description: "Please try signing out again.",
        });
        return;
      }

      clearAccessTokenCache();
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Sign-out failed", {
        description: "Please try signing out again.",
      });
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-8">
        <p className="inline-flex items-center gap-2 font-heading text-[11px] font-semibold uppercase tracking-[0.2em] text-forest">
          <span aria-hidden="true" className="h-px w-6 bg-forest" />
          One more step
        </p>
        <h1 className="mt-4 font-heading text-2xl font-bold tracking-tight text-midnight sm:text-[1.75rem]">
          Complete Your Profile
        </h1>
        <p className="mt-2 font-sans text-sm leading-6 text-ink/65">
          Hi {name || "there"}, add a phone number so our team can coordinate
          your waste pickups.
        </p>
        <p className="mt-1 font-sans text-xs text-ink/50">{email}</p>
      </div>

      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="phone" className="text-[13px] font-semibold text-ink">
            Phone Number
          </Label>
          <div className="relative">
            <Phone
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+880 17 99 009900"
              value={phone}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "phone-error" : undefined}
              className={cn(inputClasses, "pr-4")}
            />
          </div>
          {error ? (
            <p
              id="phone-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {error}
            </p>
          ) : (
            <p className="text-xs leading-5 text-ink/55">
              Use 10-15 digits. Spaces, dashes, and a leading + are allowed.
            </p>
          )}
        </div>

        <Button
          type="submit"
          disabled={isSubmitting || isSigningOut}
          className="h-11 w-full rounded-lg bg-forest text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep-green focus-visible:ring-forest/30 disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              Saving phone number...
            </>
          ) : (
            <>
              Complete Profile
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={handleSignOut}
          disabled={isSubmitting || isSigningOut}
          className="h-11 w-full rounded-lg border-border bg-white text-sm font-semibold text-ink hover:bg-surface disabled:opacity-70"
        >
          {isSigningOut ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              Signing out...
            </>
          ) : (
            <>
              <LogOut className="size-4" />
              Use a different account
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
