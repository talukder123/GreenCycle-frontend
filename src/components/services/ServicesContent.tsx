"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CircleAlert,
  Recycle,
  RefreshCw,
  Tags,
} from "lucide-react";
import { toast } from "sonner";
import { PublicCategoryCard } from "@/components/categories/PublicCategoryCard";
import { PublicCategoryDetailsDialog } from "@/components/categories/PublicCategoryDetailsDialog";
import { categoriesApi } from "@/lib/api/categories";
import { getApiErrorMessage } from "@/lib/api/client";
import { useSession } from "@/lib/auth-client";
import type { Category } from "@/lib/categories";
import { normalizeRole } from "@/lib/roles";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";

function ServiceGridLoading() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2, 3, 4, 5].map((item) => (
        <div
          key={item}
          className="overflow-hidden rounded-lg border border-deep-green/15 bg-white shadow-sm"
        >
          <Skeleton className="aspect-[16/10] w-full rounded-none" />
          <div className="space-y-3 p-5">
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <div className="flex gap-2 pt-2">
              <Skeleton className="h-6 w-20 rounded-md" />
              <Skeleton className="h-6 w-24 rounded-md" />
            </div>
            <Skeleton className="mt-4 h-4 w-32" />
            <div className="grid gap-2 pt-2 sm:grid-cols-2">
              <Skeleton className="h-10 w-full rounded-md" />
              <Skeleton className="h-10 w-full rounded-md" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ServicesContent() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null
  );

  useEffect(() => {
    let cancelled = false;

    categoriesApi
      .getActive()
      .then((items) => {
        if (cancelled) return;
        setCategories(
          items.filter((category) => category.isActive === true)
        );
        setLoadError(null);
        setIsLoading(false);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setLoadError(
          getApiErrorMessage(
            error,
            "We could not load our services right now. Please try again."
          )
        );
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function handleRetry() {
    setIsLoading(true);
    setLoadError(null);
    setReloadKey((current) => current + 1);
  }

  function handleRequestPickup() {
    if (isPending) {
      toast.info("Checking your account", {
        description: "Please try again in a moment.",
      });
      return;
    }

    const user = session?.user;

    if (!user) {
      router.push("/login");
      return;
    }

    const role = normalizeRole(user.role);

    if (role === "customer") {
      router.push("/dashboard/request-pickup");
      return;
    }

    toast.info("Pickup requests require a Customer account", {
      description:
        role === "admin"
          ? "Admin accounts manage collection requests from the Admin dashboard."
          : "Operator accounts manage assigned pickups from the Operator dashboard.",
    });
  }

  return (
    <main className="flex-1 bg-surface">
      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 font-heading text-xs font-semibold uppercase tracking-[0.18em] text-forest">
            <span aria-hidden="true" className="h-px w-6 bg-forest" />
            Collection &amp; recycling services
          </p>
          <h1 className="mt-5 font-heading text-4xl font-bold tracking-tight text-midnight sm:text-5xl">
            Our Services
          </h1>
          <p className="mt-4 max-w-2xl font-sans text-base leading-7 text-ink/70 sm:text-lg sm:leading-8">
            GreenCycle collects and recycles a wide range of household and
            business waste. Choose a category below, request a pickup, and our
            team will handle the rest from collection through responsible
            recycling.
          </p>
        </div>

        <div className="mt-8 flex items-start gap-3 rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm sm:items-center sm:p-5">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-mint/30 text-forest"
          >
            <Recycle className="size-5" />
          </span>
          <p className="font-sans text-sm leading-6 text-ink/70">
            Each service below is an active waste category managed by our team.
            Prices are shown per kilogram and confirmed against the actual
            collected weight.
          </p>
        </div>

        <div className="mt-10">
          {isLoading ? (
            <ServiceGridLoading />
          ) : loadError ? (
            <div className="rounded-lg border border-destructive/20 bg-white p-5 shadow-sm">
              <Alert
                variant="destructive"
                className="rounded-md border-destructive/20 bg-destructive/5"
              >
                <CircleAlert />
                <AlertTitle className="font-heading font-semibold">
                  Could not load our services
                </AlertTitle>
                <AlertDescription>{loadError}</AlertDescription>
              </Alert>

              <Button
                type="button"
                variant="outline"
                onClick={handleRetry}
                className="mt-4 rounded-md border-forest/30 bg-white text-deep-green hover:bg-mint/40"
              >
                <RefreshCw className="size-4" aria-hidden="true" />
                Try again
              </Button>
            </div>
          ) : categories.length === 0 ? (
            <Empty className="rounded-lg! border border-dashed border-deep-green/25 bg-white py-12 shadow-sm">
              <EmptyMedia
                variant="icon"
                className="rounded-md! bg-mint/30 text-forest"
              >
                <Tags aria-hidden="true" />
              </EmptyMedia>
              <EmptyHeader>
                <EmptyTitle className="font-heading text-base font-bold text-midnight">
                  No services available right now
                </EmptyTitle>
                <EmptyDescription>
                  There are no active waste categories available for collection
                  at the moment. Please check back later.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleRetry}
                  className="rounded-md border-forest/30 bg-white text-deep-green hover:bg-mint/40"
                >
                  <RefreshCw className="size-4" aria-hidden="true" />
                  Refresh services
                </Button>
              </EmptyContent>
            </Empty>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <PublicCategoryCard
                  key={category._id}
                  category={category}
                  onViewDetails={setSelectedCategory}
                  onRequestPickup={handleRequestPickup}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <PublicCategoryDetailsDialog
        category={selectedCategory}
        onOpenChange={(open) => {
          if (!open) setSelectedCategory(null);
        }}
        onRequestPickup={handleRequestPickup}
      />
    </main>
  );
}
