"use client";

export function UploadProgress({
  progress,
  label,
}: {
  progress: number;
  label: string;
}) {
  return (
    <div className="mt-3">
      <div className="flex items-center justify-between gap-2 font-sans text-xs font-medium text-ink/65">
        <span>Uploading image...</span>
        <span className="tabular-nums">{progress}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        className="mt-1.5 h-1.5 w-full overflow-hidden rounded-sm bg-slate-200"
      >
        <div
          className="h-full rounded-sm bg-forest motion-safe:transition-[width] motion-safe:duration-200 motion-reduce:transition-none"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
