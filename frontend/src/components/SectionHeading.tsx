import type { ReactNode } from "react";

export function SectionHeading({
  index,
  title,
  description,
  action,
}: {
  index: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div className="flex items-baseline gap-3">
        <span className="mono text-[11px] text-accent/70">{index}</span>
        <div>
          <h2 className="font-display text-lg font-semibold tracking-tight text-mist sm:text-xl">
            {title}
          </h2>
          {description && <p className="mt-1 text-xs text-muted">{description}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}
