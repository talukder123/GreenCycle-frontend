"use client";

import { useRouter } from "next/navigation";
import { CircleAlert, RefreshCw } from "lucide-react";
import { ProfileForm } from "@/components/dashboard/customer/profile/ProfileForm";
import { ProfileSummaryCard } from "@/components/dashboard/customer/profile/ProfileSummaryCard";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserProfile } from "@/hooks/use-user-profile";
import { useSession } from "@/lib/auth-client";
import type { UserProfile } from "@/lib/profile";

function ProfileLoadingSkeleton() {
  return (
    <div
      aria-busy="true"
      className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:items-start"
    >
      <span className="sr-only">Loading profile...</span>

      <div
        aria-hidden="true"
        className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="flex flex-col items-center">
          <Skeleton className="size-24 rounded-md" />
          <Skeleton className="mt-4 h-6 w-40" />
          <div className="mt-3 flex gap-2">
            <Skeleton className="h-6 w-24 rounded-md" />
            <Skeleton className="h-6 w-28 rounded-md" />
          </div>
        </div>
        <div className="mt-6 space-y-4 border-t border-border pt-5">
          {Array.from({ length: 2 }).map((_, index) => (
            <div key={index} className="flex gap-3">
              <Skeleton className="size-4 rounded-md" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-4 w-40 max-w-full" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div
        aria-hidden="true"
        className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
      >
        <Skeleton className="h-6 w-32" />
        <Skeleton className="mt-2 h-4 w-64 max-w-full" />
        <div className="mt-6 space-y-5">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-11 w-full rounded-md" />
            </div>
          ))}
          <div className="rounded-lg border border-deep-green/15 bg-slate-50/60 p-4">
            <div className="flex gap-4">
              <Skeleton className="size-24 rounded-md" />
              <div className="flex-1 space-y-3">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-9 w-40 rounded-md" />
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3 border-t border-border pt-5">
            <Skeleton className="h-11 w-24 rounded-md" />
            <Skeleton className="h-11 w-32 rounded-md" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function UserProfileView({
  roleLabel,
  showAccountHints = true,
}: {
  roleLabel: string;
  showAccountHints?: boolean;
}) {
  const { profile, setProfile, isLoading, error, retry } =
    useUserProfile();
  const { refetch } = useSession();
  const router = useRouter();

  async function handleSaved(updated: UserProfile) {
    setProfile(updated);
    await refetch().catch(() => undefined);
    router.refresh();
  }

  if (isLoading) {
    return <ProfileLoadingSkeleton />;
  }

  if (error || !profile) {
    return (
      <div className="mt-6 rounded-lg border border-destructive/20 bg-white p-5 shadow-sm">
        <Alert
          variant="destructive"
          className="rounded-md border-destructive/20 bg-destructive/5"
        >
          <CircleAlert />
          <AlertTitle className="font-heading font-semibold">
            Could not load your profile
          </AlertTitle>
          <AlertDescription>
            {error ??
              "Your profile is unavailable right now. Please try again."}
          </AlertDescription>
        </Alert>

        <Button
          type="button"
          variant="outline"
          onClick={retry}
          className="mt-4 rounded-md border-forest/30 bg-white text-deep-green hover:bg-mint/40"
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:items-start">
      <ProfileSummaryCard
        profile={profile}
        roleLabel={roleLabel}
        showAccountHints={showAccountHints}
      />
      <ProfileForm
        key={`${profile.id}:${profile.updatedAt ?? ""}`}
        profile={profile}
        onSaved={handleSaved}
        showAccountHints={showAccountHints}
      />
    </div>
  );
}
