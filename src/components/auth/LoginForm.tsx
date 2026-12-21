"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, LoaderCircle, Lock, Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GoogleIcon } from "@/components/auth/GoogleIcon";
import { authClient, signIn } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { getDashboardPath, hasPhoneNumber } from "@/lib/roles";
import { validateEmail } from "@/lib/validation";
import { cn } from "@/lib/utils";

type FieldName = "email" | "password";

type FormValues = Record<FieldName, string>;

type FormErrors = Partial<Record<FieldName, string>>;

type TouchedFields = Partial<Record<FieldName, boolean>>;

const FIELD_NAMES: FieldName[] = ["email", "password"];

function createEmptyValues(): FormValues {
  return {
    email: "",
    password: "",
  };
}

function validateField(field: FieldName, values: FormValues): string | undefined {
  switch (field) {
    case "email":
      return validateEmail(values.email);
    case "password":
      if (!values.password) return "Password is required.";
      return undefined;
  }
}

function validateForm(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  for (const field of FIELD_NAMES) {
    const error = validateField(field, values);
    if (error) {
      errors[field] = error;
    }
  }

  return errors;
}

function FormField({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-[13px] font-semibold text-ink">
        {label}
      </Label>
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs font-medium text-destructive"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

const inputClasses =
  "h-11 rounded-lg border-border bg-surface/70 pl-10 text-sm shadow-xs placeholder:text-muted-foreground/70 focus-visible:border-forest/60 focus-visible:ring-forest/15";

export function LoginForm({ initialError }: { initialError?: string }) {
  const router = useRouter();
  const [values, setValues] = useState<FormValues>(createEmptyValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<TouchedFields>({});
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  useEffect(() => {
    if (!initialError) return;

    toast.error("Google sign-in failed", {
      description:
        "We could not complete sign-in with Google. Try again or use your email and password.",
    });
  }, [initialError]);

  function handleChange(field: FieldName) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      const nextValues = { ...values, [field]: event.target.value };
      setValues(nextValues);

      if (touched[field]) {
        setErrors((current) => ({
          ...current,
          [field]: validateField(field, nextValues),
        }));
      }
    };
  }

  function handleBlur(field: FieldName) {
    return () => {
      setTouched((current) => ({ ...current, [field]: true }));
      setErrors((current) => ({
        ...current,
        [field]: validateField(field, values),
      }));
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || isGoogleLoading) return;

    const nextErrors = validateForm(values);
    setErrors(nextErrors);
    setTouched(
      FIELD_NAMES.reduce<TouchedFields>(
        (all, field) => ({ ...all, [field]: true }),
        {}
      )
    );

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Check your details", {
        description: "Please fix the highlighted fields and try again.",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const { data, error } = await signIn.email({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });

      if (error) {
        toast.error("Sign-in failed", {
          description: getAuthErrorMessage(error, "Incorrect email or password."),
        });
        return;
      }

      const user =
        data?.user ?? (await authClient.getSession()).data?.user;

      if (!user) {
        toast.error("Sign-in failed", {
          description: "We could not load your session. Please try again.",
        });
        return;
      }

      toast.success("Welcome back", {
        description: `Signed in as ${user.name}.`,
      });

      router.push(
        hasPhoneNumber(user.phone)
          ? getDashboardPath(user.role)
          : "/auth/complete-profile"
      );
      router.refresh();
    } catch (error) {
      toast.error("Sign-in failed", {
        description: getAuthErrorMessage(
          error,
          "Something went wrong. Please try again."
        ),
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleLogin() {
    if (isSubmitting || isGoogleLoading) return;
    setIsGoogleLoading(true);

    try {
      const { error } = await signIn.social({
        provider: "google",
        callbackURL: "/auth/complete-profile",
        errorCallbackURL: "/login?error=google",
      });

      if (error) {
        toast.error("Google sign-in failed", {
          description: getAuthErrorMessage(
            error,
            "Please try continuing with Google again."
          ),
        });
        setIsGoogleLoading(false);
      }
    } catch (error) {
      toast.error("Google sign-in failed", {
        description: getAuthErrorMessage(
          error,
          "Please try continuing with Google again."
        ),
      });
      setIsGoogleLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-8">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-midnight sm:text-[1.75rem]">
          Welcome Back
        </h1>
        <p className="mt-2 font-sans text-sm leading-6 text-ink/65">
          Sign in to manage your pickups and recycling.
        </p>
      </div>

      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <FormField id="email" label="Email Address" error={errors.email}>
          <div className="relative">
            <Mail
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={values.email}
              onChange={handleChange("email")}
              onBlur={handleBlur("email")}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "email-error" : undefined}
              className={inputClasses}
            />
          </div>
        </FormField>

        <FormField id="password" label="Password" error={errors.password}>
          <div className="relative">
            <Lock
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={values.password}
              onChange={handleChange("password")}
              onBlur={handleBlur("password")}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "password-error" : undefined}
              className={cn(inputClasses, "pr-11")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute right-2.5 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-mint/30 hover:text-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
        </FormField>

        <Button
          type="submit"
          disabled={isSubmitting || isGoogleLoading}
          className="h-11 w-full rounded-lg bg-forest text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep-green focus-visible:ring-forest/30 disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              Sign In
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>

        <div className="relative flex items-center py-1">
          <span className="h-px flex-1 bg-border" />
          <span className="px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Or
          </span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={handleGoogleLogin}
          disabled={isSubmitting || isGoogleLoading}
          className="h-11 w-full rounded-lg border-border bg-white text-sm font-semibold text-ink hover:bg-surface disabled:opacity-70"
        >
          {isGoogleLoading ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              Redirecting to Google...
            </>
          ) : (
            <>
              <GoogleIcon className="size-4" />
              Continue with Google
            </>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink/70">
        New to GreenCycle?{" "}
        <Link
          href="/register"
          className="font-semibold text-forest underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
