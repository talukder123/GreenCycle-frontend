"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CircleAlert, RefreshCw, Tags } from "lucide-react";
import { toast } from "sonner";
import { CategoryImage } from "@/components/admin/categories/CategoryImage";
import { PublicCategoryDetailsDialog } from "@/components/categories/PublicCategoryDetailsDialog";
import { ArrowRightIcon } from "@/components/ui/icons";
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

const GRID_CLASSES = "grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

function CategoriesLoading() {
  return (
    <div className={GRID_CLASSES}>
      {Array.from({ length: 8 }, (_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-xl border border-deep-green/10 bg-white shadow-sm"
        >
          <Skeleton className="aspect-[4/3] w-full rounded-none" />
          <div className="space-y-3 p-5">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="mt-5 h-10 w-full rounded-md" />
          </div>
        </div>
      ))}
    </div>
  );
}

function CategoryCard({
  category,
  onLearnMore,
}: {
  category: Category;
  onLearnMore: (category: Category) => void;
}) {
  const name = category.name?.trim() || "Waste category";
  const description =
    category.description?.trim() ||
    "No description is available for this category.";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-deep-green/10 bg-white shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:border-forest/25 hover:shadow-xl">
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-deep-green/10 bg-surface">
        <CategoryImage
          src={category.image}
          alt={`${name} waste category`}
          className="transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-heading text-lg font-bold tracking-tight text-midnight transition-colors duration-200 group-hover:text-forest">
          {name}
        </h3>
        <p className="mt-2 line-clamp-3 font-sans text-sm leading-6 text-ink/70">
          {description}
        </p>

        <div className="mt-auto pt-5">
          <button
            type="button"
            onClick={() => onLearnMore(category)}
            className="inline-flex w-full items-center justify-between gap-2 rounded-md border border-forest/20 bg-white px-4 py-2.5 font-heading text-sm font-semibold text-deep-green transition-colors duration-200 hover:border-forest hover:bg-forest hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-white"
          >
            <span>
              Learn More
              <span className="sr-only"> about {name}</span>
            </span>
            <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function HomeCategoriesSection() {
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
        setCategories(items.filter((category) => category.isActive === true));
        setLoadError(null);
        setIsLoading(false);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setLoadError(
          getApiErrorMessage(
            error,
            "We could not load waste categories right now. Please try again."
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
    <section className="relative w-full bg-slate-50 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 font-heading text-xs font-semibold uppercase tracking-[0.18em] text-forest">
            <span aria-hidden="true" className="h-px w-6 bg-forest" />
            Waste Categories
          </p>
          <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight text-midnight sm:text-4xl">
            Explore What We Collect
          </h2>
          <p className="mt-4 font-sans text-base leading-7 text-ink/70">
            GreenCycle collects and recycles a wide range of waste — from
            everyday recyclables to organic and electronic materials. Browse
            the categories below to see what we can pick up for you.
          </p>
        </div>

        <div className="mt-10 sm:mt-12">
          {isLoading ? (
            <CategoriesLoading />
          ) : loadError ? (
            <div className="mx-auto max-w-2xl rounded-xl border border-destructive/20 bg-white p-5 shadow-sm">
              <Alert
                variant="destructive"
                className="rounded-md border-destructive/20 bg-destructive/5"
              >
                <CircleAlert />
                <AlertTitle className="font-heading font-semibold">
                  Could not load waste categories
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
            <Empty className="rounded-xl! border border-dashed border-deep-green/25 bg-white py-12 shadow-sm">
              <EmptyMedia
                variant="icon"
                className="rounded-md! bg-mint/30 text-forest"
              >
                <Tags aria-hidden="true" />
              </EmptyMedia>
              <EmptyHeader>
                <EmptyTitle className="font-heading text-base font-bold text-midnight">
                  No active waste categories
                </EmptyTitle>
                <EmptyDescription>
                  There are no waste categories available for collection right
                  now. Please check back later.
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
                  Refresh categories
                </Button>
              </EmptyContent>
            </Empty>
          ) : (
            <div className={GRID_CLASSES}>
              {categories.map((category) => (
                <CategoryCard
                  key={category._id}
                  category={category}
                  onLearnMore={setSelectedCategory}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <PublicCategoryDetailsDialog
        category={selectedCategory}
        onOpenChange={(open) => {
          if (!open) setSelectedCategory(null);
        }}
        onRequestPickup={handleRequestPickup}
      />
    </section>
  );
}
