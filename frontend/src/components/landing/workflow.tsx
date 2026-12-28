"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { CasesArt, FirstScoreArt, RecheckArt, UploadArt } from "@/components/landing/art";
import { afterFonts, Caption, gsap, Headline, playOnScroll, playPanel, prefersReducedMotion, ScrollTrigger, sectionTitle } from "@/components/landing/fx";
import { cn } from "@/components/ui/utils";

const steps = [
  { title: "Bring in payments", body: "Enter one payment, upload a CSV or start the live stream. Each file is checked before anything is scored.", Art: UploadArt },
  { title: "Get a first score", body: "XGBoost scores the payment and lists the features that mattered most.", Art: FirstScoreArt },
  { title: "Re-check the close calls", body: "Scores in the uncertain range go to the quantum model. If it takes too long, the first model's decision stands.", Art: RecheckArt },
  { title: "Decide with the evidence", body: "Flagged payments open a case. The analyst reads the reasons, asks questions and records a decision.", Art: CasesArt },
];

export function Workflow() {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const element = root.current;
    if (!element || prefersReducedMotion()) return;
    return afterFonts(() => {
      const media = gsap.matchMedia(element);
      const cards = gsap.utils.toArray<HTMLElement>("[data-step]", element);
      media.add("(min-width: 1024px) and (min-height: 680px)", () => {
        const cleanups: (() => void)[] = [];
        const played = new Set<number>();
        const show = (index: number) => {
          setActive(index);
          if (played.has(index)) return;
          played.add(index);
          cleanups.push(playPanel(cards[index]));
        };
        gsap.set("[data-title],[data-body],[data-art]", { autoAlpha: 0 });
        ScrollTrigger.create({ trigger: "[data-stage]", start: "top 55%", once: true, onEnter: () => show(0) });
        pin.current = ScrollTrigger.create({
          trigger: "[data-stage]",
          start: "top top",
          end: `+=${steps.length * 70}%`,
          pin: true,
          onUpdate: ({ progress }) => show(Math.min(steps.length - 1, Math.floor(progress * steps.length))),
        });
        gsap.fromTo("[data-fill]", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: "[data-stage]", start: "top top", end: () => pin.current?.end ?? 0, scrub: 0.4 } });
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
        return () => { pin.current = null; cleanups.forEach((undo) => undo()); };
      });
      media.add("not all and (min-width: 1024px) and (min-height: 680px)", () => playOnScroll(cards));
      return () => media.revert();
    });
  }, []);

  function jump(index: number) {
    if (!pin.current) return;
    const { start, end } = pin.current;
    window.scrollTo({ top: start + ((end - start) * (index + 0.5)) / steps.length, behavior: "smooth" });
  }

  return (
    <section id="workflow" ref={root} className="bg-sand">
      <div data-stage className="py-24 pin:flex pin:h-screen pin:items-center pin:py-0">
        <div className="nc-container grid gap-12 pin:grid-cols-[0.85fr_1.15fr] pin:items-center pin:gap-16">
          <div>
            <Caption className="!text-muted">How it works</Caption>
            <Headline text="From payment to decision in four steps." className={cn(sectionTitle, "max-w-[14ch]")} />
            <div className="relative mt-12 hidden pl-7 pin:block">
              <span aria-hidden="true" className="absolute inset-y-1 left-0 w-0.5 bg-stone"><span data-fill className="block h-full origin-top bg-ink" /></span>
              <ol className="m-0 list-none space-y-1 p-0">
                {steps.map((step, index) => (
                  <li key={step.title}>
                    <button
                      type="button"
                      onClick={() => jump(index)}
                      aria-current={active === index ? "step" : undefined}
                      className={cn("nc-display block w-full py-2 text-left text-[1.45rem] transition-[color,translate] duration-500 ease-snap", active === index ? "translate-x-1.5 text-ink" : "text-muted hover:text-ink")}
                    >
                      {step.title}
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <div className="space-y-6 pin:relative pin:h-[min(620px,78vh)] pin:space-y-0">
            {steps.map(({ title, body, Art }, index) => (
              <article
                key={title}
                data-step
                className={cn(
                  "flex flex-col justify-between gap-8 rounded-3xl bg-panel p-7 text-on-panel transition-[opacity,visibility,translate] duration-500 sm:p-10 pin:absolute pin:inset-0",
                  active !== index && "pin:invisible pin:translate-y-6 pin:opacity-0",
                )}
              >
                <div>
                  <h3 data-title className="nc-display m-0 text-[clamp(1.8rem,2.6vw,2.5rem)]">{title}</h3>
                  <p data-body className="m-0 mt-4 max-w-lg text-[16px] leading-relaxed text-stone">{body}</p>
                </div>
                <div data-art className="mx-auto min-h-0 w-full max-w-[460px] rounded-2xl bg-[#f3f5f7] pin:flex-1"><Art /></div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
