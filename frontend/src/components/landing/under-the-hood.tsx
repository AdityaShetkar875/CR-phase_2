"use client";

import { useLayoutEffect, useRef } from "react";
import { DiagramArt } from "@/components/landing/art";
import { Caption, Headline, playOnScroll, prefersReducedMotion, sectionTitle } from "@/components/landing/fx";
import { cn } from "@/components/ui/utils";

const layers = [
  ["Data", "Split by time and checksummed, so results can be repeated.", "Python, Pydantic"],
  ["Screen", "XGBoost, calibrated on training data.", "XGBoost, scikit-learn"],
  ["Second opinion", "PCA to 8 values, one per qubit, then a support vector machine.", "NumPy, Qiskit"],
  ["Decision", "Threshold, reasons and fallback in one saved trace.", "FastAPI"],
  ["Workspace", "Charts, cases and the assistant.", "Next.js, ECharts, LangChain"],
];

export function UnderTheHood() {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (prefersReducedMotion() || !root.current) return;
    return playOnScroll([root.current]);
  }, []);
  return (
    <section id="under-the-hood" className="scroll-mt-16 pb-28 lg:pb-40">
      <div className="nc-container">
        <Caption>Under the hood</Caption>
        <Headline text="Most payments take the short path." className={cn(sectionTitle, "max-w-[18ch]")} />
        <div ref={root} className="mt-14">
          <div tabIndex={0} role="group" aria-label="Model diagram" className="overflow-x-auto rounded-3xl border border-rule bg-[#ffffff] p-5 sm:p-10"><div data-art><DiagramArt /></div></div>
          <ol className="m-0 mt-6 grid list-none gap-8 rounded-3xl bg-panel p-7 text-on-panel sm:grid-cols-2 sm:p-10 lg:grid-cols-5">
            {layers.map(([name, detail, stack]) => (
              <li key={name} data-row className="flex flex-col border-t border-[#5a6b7b] pt-5">
                <h3 className="nc-display m-0 text-[1.45rem]">{name}</h3>
                <p className="m-0 mt-2 flex-1 text-[15px] leading-relaxed text-stone">{detail}</p>
                <p className="m-0 mt-5 font-mono text-[12px] text-stone">{stack}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
