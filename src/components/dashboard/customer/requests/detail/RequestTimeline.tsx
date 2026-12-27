import { Check } from "lucide-react";
import { buildRequestTimeline } from "@/lib/request-details";
import {
  formatDateTime,
  type CollectionRequest,
} from "@/lib/requests";

export function RequestTimeline({
  request,
}: {
  request: CollectionRequest;
}) {
  const events = buildRequestTimeline(request);

  return (
    <section
      aria-labelledby="request-timeline-heading"
      className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
    >
      <h2
        id="request-timeline-heading"
        className="font-heading text-lg font-bold tracking-tight text-midnight"
      >
        Status Timeline
      </h2>
      <p className="mt-1 font-sans text-xs leading-5 text-ink/55">
        Milestones recorded for this request. Times are shown only when
        actually recorded.
      </p>

      <ol className="mt-5">
        {events.map((event, index) => (
          <li key={event.key} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                aria-hidden="true"
                className={`flex size-6 shrink-0 items-center justify-center rounded-md border ${
                  event.state === "current"
                    ? "border-forest bg-forest text-white"
                    : "border-forest/30 bg-mint/30 text-forest"
                }`}
              >
                {event.state === "current" ? (
                  <span className="size-1.5 rounded-full bg-white" />
                ) : (
                  <Check className="size-3.5" />
                )}
              </span>
              {index < events.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="mt-1 w-px flex-1 bg-forest/20"
                />
              ) : null}
            </div>

            <div
              className={`min-w-0 ${
                index < events.length - 1 ? "pb-5" : ""
              }`}
            >
              <p className="font-heading text-sm font-semibold text-midnight">
                {event.label}
              </p>
              <p className="mt-0.5 font-sans text-xs text-ink/55">
                {event.timestamp
                  ? formatDateTime(event.timestamp)
                  : "Time not recorded"}
              </p>
              {event.description ? (
                <p className="mt-1 whitespace-pre-line font-sans text-xs leading-5 text-ink/65">
                  {event.description}
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
