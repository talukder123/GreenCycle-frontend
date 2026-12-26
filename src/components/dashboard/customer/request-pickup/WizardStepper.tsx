import { Check } from "lucide-react";
import { WIZARD_STEPS, type WizardStep } from "@/lib/request-pickup";

export function WizardStepper({
  currentStep,
}: {
  currentStep: WizardStep;
}) {
  const currentMeta =
    WIZARD_STEPS.find((item) => item.step === currentStep) ??
    WIZARD_STEPS[0];
  const progressPercentage =
    (currentStep / WIZARD_STEPS.length) * 100;

  return (
    <nav aria-label="Request pickup progress">
      <div className="sm:hidden">
        <div className="flex items-center justify-between gap-3">
          <p className="font-heading text-xs font-semibold uppercase tracking-[0.14em] text-forest">
            Step {currentStep} of {WIZARD_STEPS.length}
          </p>
          <p className="font-heading text-xs font-semibold text-midnight">
            {currentMeta.label}
          </p>
        </div>
        <div
          role="progressbar"
          aria-label="Request pickup progress"
          aria-valuemin={1}
          aria-valuemax={WIZARD_STEPS.length}
          aria-valuenow={currentStep}
          className="mt-2 h-1.5 w-full overflow-hidden rounded-sm bg-slate-100"
        >
          <div
            className="h-full rounded-sm bg-forest motion-safe:transition-[width] motion-safe:duration-300 motion-reduce:transition-none"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      <ol className="hidden gap-2 sm:grid sm:grid-cols-5">
        {WIZARD_STEPS.map((step, index) => {
          const isCompleted = step.step < currentStep;
          const isCurrent = step.step === currentStep;

          return (
            <li
              key={step.step}
              aria-current={isCurrent ? "step" : undefined}
              className="min-w-0"
            >
              <div className="flex items-center gap-2">
                <span
                  className={`flex size-7 shrink-0 items-center justify-center rounded-md border font-heading text-xs font-bold ${
                    isCompleted
                      ? "border-forest bg-forest text-white"
                      : isCurrent
                        ? "border-forest bg-mint/30 text-deep-green"
                        : "border-border bg-slate-50 text-ink/45"
                  }`}
                >
                  {isCompleted ? (
                    <Check className="size-4" aria-hidden="true" />
                  ) : (
                    step.step
                  )}
                </span>
                {index < WIZARD_STEPS.length - 1 ? (
                  <span
                    aria-hidden="true"
                    className={`h-px flex-1 ${
                      isCompleted ? "bg-forest/40" : "bg-border"
                    }`}
                  />
                ) : null}
              </div>
              <p
                className={`mt-2 font-heading text-[11px] font-semibold uppercase tracking-[0.08em] ${
                  isCurrent
                    ? "text-midnight"
                    : isCompleted
                      ? "text-ink/70"
                      : "text-ink/45"
                }`}
              >
                {step.label}
              </p>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
