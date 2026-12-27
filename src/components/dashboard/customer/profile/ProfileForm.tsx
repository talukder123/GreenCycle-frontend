"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  LoaderCircle,
  Lock,
  Mail,
  Phone,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { ProfileImageField } from "@/components/dashboard/customer/profile/ProfileImageField";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/api/client";
import { uploadsApi } from "@/lib/api/uploads";
import { usersApi } from "@/lib/api/users";
import {
  createInitialProfileImageUploadState,
  validateProfileImageFile,
  type ProfileImageUploadState,
  type UserProfile,
} from "@/lib/profile";
import { validateFullName, validatePhone } from "@/lib/validation";
import { cn } from "@/lib/utils";

type ProfileFormErrors = {
  name?: string;
  phone?: string;
  image?: string;
};

const inputClasses =
  "h-11 w-full rounded-md! border-deep-green/15 bg-surface/70 pl-10 text-sm shadow-xs placeholder:text-muted-foreground/70 focus-visible:border-forest/60 focus-visible:ring-forest/15 aria-invalid:border-destructive/60";

const primaryButtonClasses =
  "h-11 w-full rounded-md bg-forest px-5 font-heading text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:opacity-60 motion-reduce:transition-none sm:w-auto";

const secondaryButtonClasses =
  "inline-flex h-11 w-full items-center justify-center rounded-md border border-forest/25 bg-white px-5 font-heading text-sm font-semibold text-deep-green transition-colors duration-200 hover:border-forest/50 hover:bg-mint/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:opacity-60 motion-reduce:transition-none sm:w-auto";

export function ProfileForm({
  profile,
  onSaved,
}: {
  profile: UserProfile;
  onSaved: (profile: UserProfile) => Promise<void>;
}) {
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [image, setImage] = useState<string | null>(profile.image);
  const [errors, setErrors] = useState<ProfileFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [imageUpload, setImageUpload] =
    useState<ProfileImageUploadState>(
      createInitialProfileImageUploadState
    );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isSubmittingRef = useRef(false);
  const uploadRequestRef = useRef(0);
  const previewUrlRef = useRef<string | null>(null);

  const hasChanges =
    name.trim() !== profile.name ||
    phone.trim() !== profile.phone ||
    image !== profile.image;
  const hasImageIssue =
    imageUpload.isUploading ||
    (imageUpload.file !== null && imageUpload.error !== null);
  const canSave = hasChanges && !hasImageIssue && !isSubmitting;
  const canCancel =
    (hasChanges ||
      imageUpload.file !== null ||
      imageUpload.error !== null) &&
    !isSubmitting;

  useEffect(() => {
    return () => {
      uploadRequestRef.current += 1;

      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  function clearError(key: keyof ProfileFormErrors) {
    setErrors((current) => {
      if (!(key in current)) {
        return current;
      }

      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function revokePreview() {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
  }

  async function runImageUpload(file: File, requestId: number) {
    try {
      const uploaded = await uploadsApi.uploadImage(file, {
        onProgress: (progress) => {
          if (uploadRequestRef.current !== requestId) {
            return;
          }

          setImageUpload((current) => ({
            ...current,
            progress,
          }));
        },
      });

      if (uploadRequestRef.current !== requestId) {
        return;
      }

      revokePreview();
      setImage(uploaded.url);
      setImageUpload(createInitialProfileImageUploadState());
      clearError("image");
    } catch (error) {
      if (uploadRequestRef.current !== requestId) {
        return;
      }

      const message = getApiErrorMessage(
        error,
        "Could not upload the image. Please try again."
      );

      setImageUpload((current) => ({
        ...current,
        isUploading: false,
        error: message,
      }));
      toast.error("Image upload failed", {
        description: message,
      });
    }
  }

  function handleSelectImage(file: File) {
    clearError("image");

    const validationError = validateProfileImageFile(file);

    if (validationError) {
      setImageUpload((current) => ({
        ...current,
        error: validationError,
      }));
      return;
    }

    uploadRequestRef.current += 1;
    const requestId = uploadRequestRef.current;

    revokePreview();
    const previewUrl = URL.createObjectURL(file);
    previewUrlRef.current = previewUrl;

    setImageUpload({
      file,
      previewUrl,
      fileName: file.name,
      isUploading: true,
      progress: 0,
      error: null,
    });
    setSubmitError(null);

    void runImageUpload(file, requestId);
  }

  function handleRetryImage() {
    if (!imageUpload.file || imageUpload.isUploading) {
      return;
    }

    uploadRequestRef.current += 1;
    const requestId = uploadRequestRef.current;

    setImageUpload((current) => ({
      ...current,
      isUploading: true,
      progress: 0,
      error: null,
    }));
    clearError("image");

    void runImageUpload(imageUpload.file, requestId);
  }

  function handleCancelUpload() {
    uploadRequestRef.current += 1;
    revokePreview();
    setImageUpload(createInitialProfileImageUploadState());
    clearError("image");
  }

  function handleRemovePhoto() {
    uploadRequestRef.current += 1;
    revokePreview();
    setImageUpload(createInitialProfileImageUploadState());
    setImage(null);
    clearError("image");
    setSubmitError(null);
  }

  function handleCancel() {
    uploadRequestRef.current += 1;
    revokePreview();
    setImageUpload(createInitialProfileImageUploadState());
    setName(profile.name);
    setPhone(profile.phone);
    setImage(profile.image);
    setErrors({});
    setSubmitError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmittingRef.current) {
      return;
    }

    const nextErrors: ProfileFormErrors = {};
    const nameError = validateFullName(name);
    const phoneError = validatePhone(phone);

    if (nameError) {
      nextErrors.name = nameError;
    }

    if (phoneError) {
      nextErrors.phone = phoneError;
    }

    if (imageUpload.isUploading) {
      nextErrors.image =
        "Please wait for the image upload to finish before saving.";
    } else if (imageUpload.file && imageUpload.error) {
      nextErrors.image =
        "Retry the image upload or remove it before saving.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Check your profile details", {
        description:
          "Please fix the highlighted fields and try again.",
      });
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const updated = await usersApi.updateMe({
        name: name.trim(),
        phone: phone.trim(),
        image,
      });

      toast.success("Profile updated", {
        description: "Your profile details have been saved.",
      });

      await onSaved(updated);
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        "We could not update your profile. Please try again."
      );

      setSubmitError(message);
      toast.error("Could not update profile", {
        description: message,
      });
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <section
      aria-labelledby="profile-form-heading"
      className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="mb-5">
        <h2
          id="profile-form-heading"
          className="font-heading text-lg font-bold tracking-tight text-midnight"
        >
          Edit Profile
        </h2>
        <p className="mt-1 font-sans text-sm leading-6 text-ink/60">
          Update your name, phone number, and profile photo. Email and
          role cannot be changed here.
        </p>
      </div>

      {submitError ? (
        <Alert
          variant="destructive"
          className="mb-5 rounded-md border-destructive/20 bg-destructive/5"
        >
          <AlertTitle className="font-heading font-semibold">
            Could not update your profile
          </AlertTitle>
          <AlertDescription>{submitError}</AlertDescription>
        </Alert>
      ) : null}

      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1.5">
          <Label
            htmlFor="profile-name"
            className="font-heading text-[13px] font-semibold text-ink"
          >
            Full Name
            <span aria-hidden="true" className="ml-1 text-destructive">
              *
            </span>
          </Label>
          <div className="relative">
            <UserRound
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="profile-name"
              name="name"
              type="text"
              autoComplete="name"
              maxLength={100}
              placeholder="Enter your full name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                clearError("name");
                setSubmitError(null);
              }}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={
                errors.name ? "profile-name-error" : undefined
              }
              className={inputClasses}
            />
          </div>
          {errors.name ? (
            <p
              id="profile-name-error"
              role="alert"
              className="font-sans text-xs font-medium text-destructive"
            >
              {errors.name}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="profile-phone"
            className="font-heading text-[13px] font-semibold text-ink"
          >
            Phone Number
            <span aria-hidden="true" className="ml-1 text-destructive">
              *
            </span>
          </Label>
          <div className="relative">
            <Phone
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="profile-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+880 17 99 009900"
              value={phone}
              onChange={(event) => {
                setPhone(event.target.value);
                clearError("phone");
                setSubmitError(null);
              }}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={
                errors.phone ? "profile-phone-error" : undefined
              }
              className={inputClasses}
            />
          </div>
          {errors.phone ? (
            <p
              id="profile-phone-error"
              role="alert"
              className="font-sans text-xs font-medium text-destructive"
            >
              {errors.phone}
            </p>
          ) : (
            <p className="font-sans text-xs leading-5 text-ink/55">
              Use 10-15 digits. Spaces, dashes, and a leading + are
              allowed.
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="profile-email"
            className="font-heading text-[13px] font-semibold text-ink"
          >
            Email Address
          </Label>
          <div className="relative">
            <Mail
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="profile-email"
              name="email"
              type="email"
              value={profile.email}
              readOnly
              aria-readonly="true"
              className={cn(
                inputClasses,
                "bg-slate-100/70 pr-10 text-ink/60"
              )}
            />
            <Lock
              aria-hidden="true"
              className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
          </div>
          <p className="font-sans text-xs leading-5 text-ink/55">
            Email changes are not supported for this account.
          </p>
        </div>

        <ProfileImageField
          name={name}
          image={image}
          upload={imageUpload}
          error={errors.image}
          disabled={isSubmitting}
          onSelectFile={handleSelectImage}
          onRetry={handleRetryImage}
          onCancelUpload={handleCancelUpload}
          onRemovePhoto={handleRemovePhoto}
        />

        <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={!canCancel}
            className={secondaryButtonClasses}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={!canSave}
            className={primaryButtonClasses}
          >
            {isSubmitting ? (
              <>
                <LoaderCircle
                  className="size-4 motion-safe:animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
                Saving changes...
              </>
            ) : (
              "Save Changes"
            )}
          </Button>
        </div>

        {!hasChanges && !hasImageIssue ? (
          <p className="font-sans text-xs text-ink/50 sm:text-right">
            No changes to save.
          </p>
        ) : null}
      </form>
    </section>
  );
}
