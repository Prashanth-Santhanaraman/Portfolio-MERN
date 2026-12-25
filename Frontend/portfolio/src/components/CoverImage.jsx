import { useState } from "react";

export default function CoverImage({ src, alt, className, index }) {
  const [hasError, setHasError] = useState(false);

  const showFallback = !src || hasError;
  const hasNumericIndex = typeof index === "number" && Number.isFinite(index);
  const displayIndex = hasNumericIndex ? String(index).padStart(2, "0") : "—";
  const variation = alt?.length ?? 0;
  const numberPosition = variation % 2 === 0 ? "bottom-4 left-4" : "bottom-4 right-4";
  const background = variation % 2 === 0 ? "bg-surface" : "bg-bg";

  if (showFallback) {
    return (
      <div
        className={`relative flex flex-col justify-between overflow-hidden ${background} ${className} p-4`}
      >
        <span className="max-w-full truncate font-mono text-[11px] uppercase tracking-wider text-muted sm:text-xs">
          POST / {displayIndex}
        </span>
        <span
          className={`absolute ${numberPosition} select-none font-display text-[clamp(3rem,18vw,8rem)] font-bold leading-none tracking-tighter text-ink`}
        >
          {displayIndex}
        </span>
        <span className="max-w-full truncate self-end font-mono text-[11px] uppercase tracking-wider text-muted sm:text-xs">
          PRASHANTH.
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={`${className} object-cover grayscale transition duration-200 hover:grayscale-0 motion-reduce:transition-none`}
      onError={() => setHasError(true)}
    />
  );
}
