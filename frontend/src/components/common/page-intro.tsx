import type { ReactNode } from "react";
import { FlipTitle } from "@/components/ui/flip-title";

export function PageIntro({
  title,
  description,
  eyebrow,
  aside,
}: {
  title: string;
  description: string;
  eyebrow?: string;
  aside?: ReactNode;
}) {
  return (
    <header className="page-intro flex flex-col gap-6 pb-2 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="nc-eyebrow m-0 flex items-center gap-3 text-subtle">
            <span aria-hidden="true" className="h-px w-6 bg-stone" />
            {eyebrow}
          </p>
        )}
        <FlipTitle key={title} text={title} />
        <p className="m-0 max-w-2xl text-[15px] leading-relaxed text-muted">{description}</p>
      </div>
      {aside && <div className="shrink-0">{aside}</div>}
    </header>
  );
}
