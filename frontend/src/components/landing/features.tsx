"use client";

import { useLayoutEffect, useRef, type FocusEvent } from "react";
import { BudgetArt, CasesArt, MonitorArt, ReasonArt, StreamArt } from "@/components/landing/art";
import { afterFonts, Caption, CtaLink, gsap, Headline, playOnScroll, playPanel, prefersReducedMotion, ScrollTrigger } from "@/components/landing/fx";
import { cn } from "@/components/ui/utils";

const pinned = "(min-width: 1024px) and (min-height: 680px)";

const features = [
  {
    name: "Score a payment",
    body: "Check one payment or a whole CSV. Every result shows both scores and the reasons behind them.",
    href: "/scoring",
    action: "Open scoring",
    tone: "bg-panel text-on-panel",
    muted: "text-stone",
    line: "border-[#47525c]",
    Art: ReasonArt,
    rows: [
      ["See why it was flagged", "The features that raised or lowered the score, largest first."],
      ["Change a value", "Edit the inputs of a payment and see whether the decision changes."],
      ["Upload a CSV", "Rows are checked before scoring, then listed for review."],
    ],
  },
  {
    name: "Live stream",
    body: "Watch 50 synthetic payments arrive one at a time and follow each one through the models.",
    href: "/stream",
    action: "Open live stream",
    tone: "bg-sand text-ink",
    muted: "text-muted",
    line: "border-stone",
    Art: StreamArt,
    rows: [
      ["Follow each step", "First score, second opinion, final score and decision."],
      ["Set the speed", "Slow it down to explain it, or speed it up to finish."],
      ["Works offline", "Replay a recorded model run when the API isn't connected."],
    ],
  },
  {
    name: "Case queue",
    body: "Every flagged payment opens a case, with the highest risk at the top.",
    href: "/cases",
    action: "Open case queue",
    tone: "bg-[#47525c] text-on-panel",
    muted: "text-[#e3e7eb]",
    line: "border-[#74808b]",
    Art: CasesArt,
    rows: [
      ["Review the evidence", "Scores, reasons and a suggested verdict in one place."],
      ["Record a decision", "Confirmed fraud, genuine, or check with the cardholder."],
      ["Download a report", "Save the case and your notes as a PDF."],
    ],
  },
  {
    name: "Review budget",
    body: "Choose how many payments your team can check and see how many frauds that would have caught.",
    href: "/budget",
    action: "Open review budget",
    tone: "bg-surface text-ink",
    muted: "text-muted",
    line: "border-rule-strong",
    Art: BudgetArt,
    rows: [
      ["Pick a workload", "Move the slider to match your team's day."],
      ["Compare both models", "XGBoost alone and the hybrid on the same payments."],
      ["Uses test results", "The curve comes from payments the models never trained on."],
    ],
  },
  {
    name: "Monitoring",
    body: "Keep an eye on alerts, speed and changing patterns after the models are in use.",
    href: "/monitoring",
    action: "Open monitoring",
    tone: "bg-panel text-on-panel",
    muted: "text-stone",
    line: "border-[#47525c]",
    Art: MonitorArt,
    rows: [
      ["Spot drift", "A warning when recent payments stop looking like the training data."],
      ["Track second opinions", "How often the quantum model was asked, and how often it fell back."],
      ["Compare with analysts", "How often the suggested verdict matches the analyst's decision."],
    ],
  },
];

export function Features() {
  const root = useRef<HTMLElement>(null);
  const scroller = useRef<ScrollTrigger | null>(null);

  useLayoutEffect(() => {
    const element = root.current;
    if (!element || prefersReducedMotion()) return;
    return afterFonts(() => {
      const media = gsap.matchMedia(element);
      const panels = gsap.utils.toArray<HTMLElement>("[data-panel]", element);
      media.add(pinned, () => {
        const track = element.querySelector("[data-track]");
        const cleanups: (() => void)[] = [];
        const slide = gsap.to(track, {
          xPercent: -100 * (panels.length - 1) / panels.length,
          ease: "none",
          scrollTrigger: {
            trigger: "[data-stage]",
            start: "top top",
            end: () => `+=${window.innerWidth * (panels.length - 1) * 0.8}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            snap: { snapTo: 1 / (panels.length - 1), duration: { min: 0.2, max: 0.6 }, ease: "power1.inOut", delay: 0.08 },
          },
        });
        scroller.current = slide.scrollTrigger ?? null;
        gsap.to("[data-progress]", { scaleX: 1, ease: "none", scrollTrigger: { trigger: "[data-stage]", start: "top top", end: () => slide.scrollTrigger?.end ?? 0, scrub: true } });
        gsap.set("[data-title],[data-body],[data-art]", { autoAlpha: 0 });
        panels.forEach((panel, index) => {
          ScrollTrigger.create({
            trigger: panel,
            containerAnimation: index ? slide : undefined,
            start: index ? "left 65%" : "top 75%",
            once: true,
            onEnter: () => { cleanups.push(playPanel(panel)); },
          });
        });
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
        return () => { scroller.current = null; cleanups.forEach((undo) => undo()); };
      });
      media.add(`not all and ${pinned}`, () => playOnScroll(panels));
      return () => media.revert();
    });
  }, []);

  /** Keyboard focus moves the page to the panel that holds the focused link. */
  function follow(event: FocusEvent<HTMLElement>, index: number) {
    const trigger = scroller.current;
    if (!trigger || !event.target.matches(":focus-visible")) return;
    event.currentTarget.closest("[data-stage]")?.scrollTo(0, 0);
    window.scrollTo(0, trigger.start + ((trigger.end - trigger.start) * index) / (features.length - 1));
  }

  return (
    <section id="features" ref={root} className="scroll-mt-20 pin:scroll-mt-0">
      <div className="nc-container pb-14 pt-10 lg:pb-20">
        <Caption>Platform</Caption>
        <Headline text="Everything an analyst needs, in one workspace." className="mt-8 max-w-[20ch] text-[clamp(2.1rem,4vw,3.6rem)] text-ink" />
      </div>
      <div data-stage className="relative pin:h-screen pin:overflow-hidden">
        <div data-track className="pin:flex pin:h-full pin:w-[500vw]">
          {features.map(({ name, body, href, action, tone, muted, line, Art, rows }, index) => (
            <article key={name} data-panel onFocus={(event) => follow(event, index)} className={cn("relative overflow-hidden py-16 pin:h-full pin:w-screen pin:shrink-0 pin:py-0", tone)}>
              <span aria-hidden="true" className="nc-display pointer-events-none absolute -bottom-[0.14em] right-[3vw] hidden select-none text-[34vh] !leading-none opacity-[0.06] pin:block">{index + 1}</span>
              <div className="nc-container relative grid items-center gap-10 pin:h-full pin:grid-cols-[1fr_1.05fr] pin:gap-16 pin:pb-14">
                <div>
                  <h3 data-title className="nc-display m-0 text-[clamp(2.2rem,4.2vw,3.9rem)] !leading-[1.02]">{name}</h3>
                  <p data-body className={cn("m-0 mt-5 max-w-md text-[17px] leading-relaxed", muted)}>{body}</p>
                  <ul className={cn("m-0 mt-8 list-none border-t p-0", line)}>
                    {rows.map(([title, detail]) => (
                      <li key={title} data-row className={cn("group border-b py-3.5", line)}>
                        <h4 className="nc-display m-0 text-[1.25rem] transition-transform duration-500 ease-snap group-hover:translate-x-1.5">{title}</h4>
                        <p className={cn("m-0 mt-1 text-[14.5px] leading-relaxed", muted)}>{detail}</p>
                      </li>
                    ))}
                  </ul>
                  <div data-row className="mt-8">
                    <CtaLink href={href} variant={tone.includes("on-panel") ? "light" : "dark"}>{action}</CtaLink>
                  </div>
                </div>
                <div data-art className="mx-auto w-full max-w-[600px] rounded-3xl bg-[#f3f5f7] p-2 sm:p-4"><Art /></div>
              </div>
            </article>
          ))}
        </div>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 hidden h-1 bg-stone/40 pin:block">
          <div data-progress className="h-full origin-left scale-x-0 bg-[#74808b]" />
        </div>
      </div>
    </section>
  );
}
