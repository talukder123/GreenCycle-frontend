"use client";

import { useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  Lock,
  Mail,
  Phone,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GoogleIcon } from "@/components/auth/GoogleIcon";
import { signIn, signUp } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { getDashboardPath } from "@/lib/roles";
import {
  validateConfirmPassword,
  validateEmail,
  validateFullName,
  validatePassword,
  validatePhone,
} from "@/lib/validation";
import { cn } from "@/lib/utils";

type FieldName = "fullName" | "email" | "phone" | "password" | "confirmPassword";

type FormValues = Record<FieldName, string>;

type FormErrors = Partial<Record<FieldName, string>>;

type TouchedFields = Partial<Record<FieldName, boolean>>;

const FIELD_NAMES: FieldName[] = [
  "fullName",
  "email",
  "phone",
  "password",
  "confirmPassword",
];

function createEmptyValues(): FormValues {
  return {
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  };
}

function validateField(field: FieldName, values: FormValues): string | undefined {
  const value = values[field];

  switch (field) {
    case "fullName":
      return validateFullName(value);
    case "email":
      return validateEmail(value);
    case "phone":
      return validatePhone(value);
    case "password":
      return validatePassword(value);
    case "confirmPassword":
      return validateConfirmPassword(values.password, value);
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

export function SignUpForm() {
  const router = useRouter();
  const [values, setValues] = useState<FormValues>(createEmptyValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<TouchedFields>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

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

      if (field === "password" && touched.confirmPassword) {
        setErrors((current) => ({
          ...current,
          confirmPassword: validateField("confirmPassword", nextValues),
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
      const { data, error } = await signUp.email({
        name: values.fullName.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
        phone: values.phone.trim(),
      });

      if (error) {
        toast.error("Could not create account", {
          description: getAuthErrorMessage(
            error,
            "Please try submitting the form again."
          ),
        });
        return;
      }

      toast.success("Account created", {
        description: "Your GreenCycle customer account is ready.",
      });

      setValues(createEmptyValues());
      setErrors({});
      setTouched({});
      setShowPassword(false);
      setShowConfirmPassword(false);

      router.push(getDashboardPath(data?.user?.role));
      router.refresh();
    } catch (error) {
      toast.error("Something went wrong", {
        description: getAuthErrorMessage(
          error,
          "Please try submitting the form again."
        ),
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleSignUp() {
    if (isSubmitting || isGoogleLoading) return;
    setIsGoogleLoading(true);

    try {
      const { error } = await signIn.social({
        provider: "google",
        callbackURL: "/auth/complete-profile",
        errorCallbackURL: "/login?error=google",
      });

      if (error) {
        toast.error("Google sign-up failed", {
          description: getAuthErrorMessage(
            error,
            "Please try continuing with Google again."
          ),
        });
        setIsGoogleLoading(false);
      }
    } catch (error) {
      toast.error("Google sign-up failed", {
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
            Create Your Account
          </h1>
          <p className="mt-2 font-sans text-sm leading-6 text-ink/65">
            Start your GreenCycle journey and make every pickup count.
          </p>
        </div>

        <form noValidate onSubmit={handleSubmit} className="space-y-4">
          <FormField id="fullName" label="Full Name" error={errors.fullName}>
            <div className="relative">
              <UserRound
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id="fullName"
                name="fullName"
                type="text"
                autoComplete="name"
                placeholder="Enter your full name"
                value={values.fullName}
                onChange={handleChange("fullName")}
                onBlur={handleBlur("fullName")}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={
                  errors.fullName ? "fullName-error" : undefined
                }
                className={inputClasses}
              />
            </div>
          </FormField>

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

          <FormField id="phone" label="Phone Number" error={errors.phone}>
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
                value={values.phone}
                onChange={handleChange("phone")}
                onBlur={handleBlur("phone")}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? "phone-error" : undefined}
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
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={values.password}
                onChange={handleChange("password")}
                onBlur={handleBlur("password")}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? "password-error" : undefined
                }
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

          <FormField
            id="confirmPassword"
            label="Confirm Password"
            error={errors.confirmPassword}
          >
            <div className="relative">
              <Lock
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                value={values.confirmPassword}
                onChange={handleChange("confirmPassword")}
                onBlur={handleBlur("confirmPassword")}
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={
                  errors.confirmPassword
                    ? "confirmPassword-error"
                    : undefined
                }
                className={cn(inputClasses, "pr-11")}
              />
              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword((visible) => !visible)
                }
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                aria-pressed={showConfirmPassword}
                className="absolute right-2.5 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-mint/30 hover:text-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
              >
                {showConfirmPassword ? (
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
                Creating account...
              </>
            ) : (
              <>
                Create Account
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
            onClick={handleGoogleSignUp}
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

          <p className="text-center text-xs leading-5 text-ink/55">
            By creating an account, you agree to our{" "}
            <Link
              href="/terms-and-conditions"
              className="font-medium text-forest underline-offset-4 hover:underline"
            >
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link
              href="/privacy-policy"
              className="font-medium text-forest underline-offset-4 hover:underline"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </form>

        <p className="mt-6 text-center text-sm text-ink/70">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-forest underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
  );
}
