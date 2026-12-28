"use client";

import { useLayoutEffect, useRef } from "react";
import { DecideArt, RecheckArt, ScreenArt } from "@/components/landing/art";
import { afterFonts, Caption, CtaLink, gsap, GridLines, playOnScroll, prefersReducedMotion, Reveal, SplitText } from "@/components/landing/fx";
import { cn } from "@/components/ui/utils";

const trail = [
  ["Screen", "every payment"],
  ["Second opinion", "only when unsure"],
  ["Reason", "for every score"],
  ["Decision", "made by an analyst"],
] as const;

const keyTerms = ["every", "second", "opinion", "final", "call"];

const pillars = [
  {
    title: "Screen",
    body: "XGBoost scores every payment in under a millisecond. Most get a clear answer straight away, and the rest move on.",
    tags: ["29 features", "Every payment", "Reasons included"],
    tone: "bg-surface text-ink border border-rule",
    muted: "text-muted",
    tag: "border-rule-strong",
    Art: ScreenArt,
  },
  {
    title: "Second opinion",
    body: "Payments in the uncertain range go to a quantum support vector machine. It runs on a simulator and compares each payment with ones it has already learned from.",
    tags: ["8 simulated qubits", "20 ms limit", "Falls back safely"],
    tone: "bg-panel text-on-panel",
    muted: "text-stone",
    tag: "border-[#5a6b7b]",
    Art: RecheckArt,
  },
  {
    title: "Decide",
    body: "The scores meet a threshold that was fixed before testing. Risky payments open a case, and an analyst makes the final call.",
    tags: ["Fixed threshold", "Case queue", "Analyst decides"],
    tone: "bg-sand text-ink",
    muted: "text-muted",
    tag: "border-stone",
    Art: DecideArt,
  },
];

export function Statement() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const element = root.current;
    if (!element) return;
    return afterFonts(() => {
      let split: SplitText | undefined;
      let undo: (() => void) | undefined;
      const context = gsap.context(() => {
        const text = element.querySelector("[data-statement]");
        split = SplitText.create(text, { type: "words", wordsClass: "nc-word", aria: "none" });
        gsap.fromTo(split.words, { "--lit": 0 }, { "--lit": 1, ease: "none", stagger: 0.12, scrollTrigger: { trigger: text, start: "top 82%", end: "bottom 48%", scrub: 0.6 } });
        split.words.filter((word) => keyTerms.includes((word.textContent ?? "").toLowerCase().replace(/\W/g, ""))).forEach((word) => {
          gsap.fromTo(word, { backgroundImage: "linear-gradient(currentColor, currentColor)", backgroundRepeat: "no-repeat", backgroundPosition: "0 100%", backgroundSize: "0% 2px" }, { backgroundSize: "100% 2px", duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: word, start: "top 58%", once: true } });
        });
        const line = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: "[data-trail]", start: "top 85%", end: "top 45%", scrub: 0.7 } });
        line.from("[data-trail-line]", { scaleX: 0, transformOrigin: "0 50%", duration: 4 });
        line.from("[data-trail-node]", { scale: 0, duration: 0.5, stagger: 1 }, 0);
        const cards = gsap.utils.toArray<HTMLElement>("[data-pillar]", element);
        undo = playOnScroll(cards, "top 72%");
        gsap.matchMedia().add("(min-width: 1024px)", () => {
          cards.slice(0, -1).forEach((card, index) => {
            gsap.to(card.firstElementChild, { scale: 0.93, ease: "none", scrollTrigger: { trigger: cards[index + 1], start: "top bottom", end: "top 15%", scrub: true } });
          });
        });
      }, element);
      return () => { undo?.(); context.revert(); split?.revert(); };
    });
  }, []);

  return (
    <section id="about" ref={root} className="relative py-28 lg:py-40">
      <GridLines />
      <div className="nc-container relative">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <Caption>What it does</Caption>
          <CtaLink href="/scoring" variant="outline">Score a payment</CtaLink>
        </div>
        <p data-statement className="nc-display m-0 mt-14 max-w-[34ch] text-[clamp(1.8rem,3.3vw,3.2rem)] !leading-[1.14] text-ink">
          Needlecast checks every card payment, asks for a second opinion when the first answer is unsure, and leaves the final call to a person.
        </p>
        <div data-trail className="relative mt-20 hidden md:block">
          <span aria-hidden="true" data-trail-line className="absolute left-0 right-[25%] top-[11px] h-0.5 bg-ink" />
          <ol className="relative m-0 grid list-none grid-cols-4 p-0">
          {trail.map(([title, detail]) => (
            <li key={title} className="relative">
              <span aria-hidden="true" data-trail-node className="block h-6 w-6 rounded-full border-[2.5px] border-ink bg-canvas" />
              <span className="nc-display mt-6 block text-[1.6rem] text-ink">{title}</span>
              <span className="mt-1 block text-[15px] text-subtle">{detail}</span>
            </li>
          ))}
          </ol>
        </div>
        <div className="mt-24 space-y-6 lg:mt-36">
          {pillars.map(({ title, body, tags, tone, muted, tag, Art }, index) => (
            <div key={title} data-pillar className="lg:sticky" style={{ top: `${96 + index * 18}px` }}>
              <div className={cn("grid origin-top items-center gap-10 rounded-3xl p-7 sm:p-10 lg:min-h-[480px] lg:grid-cols-2 lg:gap-16 lg:p-14", tone)}>
                <div>
                  <h2 data-title className="nc-display m-0 text-[clamp(2.6rem,5vw,4.6rem)] !leading-none">{title}</h2>
                  <p data-body className={cn("m-0 mt-7 max-w-md text-[17px] leading-relaxed", muted)}>{body}</p>
                  <ul className="m-0 mt-8 flex list-none flex-wrap gap-2 p-0">
                    {tags.map((item) => <li key={item} data-row className={cn("rounded-full border px-4 py-1.5 text-[14px]", tag)}>{item}</li>)}
                  </ul>
                </div>
                <div data-art className="mx-auto w-full max-w-[500px] rounded-2xl bg-[#f3f5f7]"><Art /></div>
              </div>
            </div>
          ))}
        </div>
        <Reveal className="mt-10"><p className="m-0 text-[15px] text-subtle">The payment in these drawings is real. It is number 19,829 in the ULB test, and it was fraud.</p></Reveal>
      </div>
    </section>
  );
}
