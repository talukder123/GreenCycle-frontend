import type { ComponentType, ReactNode } from "react";
import Image from "next/image";
import { Leaf, ShieldCheck, Truck } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { RecycleIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

type AuthBrandPanelProps = {
  eyebrow?: string;
  heading: ReactNode;
  description: string;
};

type IconComponent = ComponentType<{ className?: string }>;

const FEATURES: { icon: IconComponent; label: string }[] = [
  { icon: Truck, label: "On-time doorstep pickups" },
  { icon: RecycleIcon, label: "Responsible recycling" },
  { icon: ShieldCheck, label: "Clear, transparent pricing" },
];

function OrbitBadge({
  icon: Icon,
  label,
  className,
}: {
  icon: IconComponent;
  label: string;
  className: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute flex items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-2.5 py-2 backdrop-blur-md",
        className
      )}
    >
      <span className="grid size-7 place-items-center rounded-md bg-mint/15 text-mint">
        <Icon className="size-3.5" />
      </span>
      <span className="font-heading text-xs font-semibold text-white/90">
        {label}
      </span>
    </div>
  );
}

function EcoOrbit() {
  return (
    <div className="relative mx-auto mt-12 hidden aspect-square w-full max-w-[19rem] sm:block lg:mt-16">
      <div
        aria-hidden="true"
        className="absolute inset-2 rounded-full border border-mint/10"
      />
      <div
        aria-hidden="true"
        className="absolute inset-8 rounded-full border border-dashed border-mint/25"
      />
      <div
        aria-hidden="true"
        className="absolute inset-16 rounded-full bg-mint/[0.04]"
      />

      <div className="absolute inset-0 grid place-items-center">
        <div
          aria-hidden="true"
          className="grid size-28 place-items-center rounded-full border border-mint/30 bg-white/[0.06] shadow-[0_0_70px_-10px_rgba(187,247,208,0.5)] backdrop-blur"
        >
          <Image
            src="/images/greenCycle_logo.png"
            alt=""
            width={1536}
            height={1024}
            sizes="112px"
            loading="eager"
            className="h-16 w-24 object-contain"
          />
        </div>
      </div>

      <OrbitBadge
        icon={Truck}
        label="Pickups"
        className="left-1/2 top-1 -translate-x-1/2 -translate-y-1/2"
      />
      <OrbitBadge
        icon={Leaf}
        label="Recycling"
        className="right-1 top-1/2 translate-x-1/2 -translate-y-1/2"
      />
      <OrbitBadge
        icon={ShieldCheck}
        label="Trusted"
        className="bottom-1 left-1/2 -translate-x-1/2 translate-y-1/2"
      />
    </div>
  );
}

export function AuthBrandPanel({
  eyebrow = "Customer registration",
  heading,
  description,
}: AuthBrandPanelProps) {
  return (
    <aside className="relative isolate flex flex-col overflow-hidden bg-midnight px-6 py-9 text-white sm:px-9 sm:py-11 lg:px-12 lg:py-14">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-[linear-gradient(160deg,#052E16_0%,#0B3D1F_45%,#14532D_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute -right-24 -top-24 -z-10 size-80 rounded-full bg-mint/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-32 -left-20 -z-10 size-96 rounded-full bg-forest/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(#BBF7D0_1px,transparent_1px)] opacity-[0.12] [background-size:22px_22px]"
      />

      <BrandLogo variant="on-dark" className="self-start" />

      <div className="mt-10 max-w-md lg:mt-14">
        <p className="inline-flex items-center gap-2 font-heading text-[11px] font-semibold uppercase tracking-[0.2em] text-mint">
          <span aria-hidden="true" className="h-px w-6 bg-mint/60" />
          {eyebrow}
        </p>
        <h2 className="mt-5 font-heading text-3xl font-bold leading-[1.12] tracking-tight text-white sm:text-4xl lg:text-[2.65rem]">
          {heading}
        </h2>
        <p className="mt-4 max-w-sm font-sans text-sm leading-7 text-mint/80 sm:text-base sm:leading-8">
          {description}
        </p>
      </div>

      <EcoOrbit />

      <ul className="mt-10 hidden gap-4 border-t border-white/10 pt-6 sm:grid sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
        {FEATURES.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-mint/10 text-mint">
              <Icon className="size-4" />
            </span>
            <span className="font-sans text-sm leading-5 text-white/75">
              {label}
            </span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
