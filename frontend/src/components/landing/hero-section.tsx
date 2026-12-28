"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Caption, CtaLink, gsap, prefersReducedMotion, TypedPhrase } from "@/components/landing/fx";
import { HeroCard } from "@/components/landing/hero-card";
import { paymentName, scoreText, testPayments, type TestPayment } from "@/content/landing-scenarios";
import { amount, count, percent } from "@/lib/format";

export interface HeroMoment {
  name: string;
  detail: string;
  reference: string;
  first: string;
  firstDetail: string;
  mark: string;
  outcome: string;
  outcomeDetail: string;
}

const { caught, ordinary, certain } = testPayments;
const moment = (payment: TestPayment, rest: Pick<HeroMoment, "name" | "firstDetail" | "mark" | "outcome" | "outcomeDetail">): HeroMoment => ({
  detail: `${paymentName(payment)}, amount ${amount.format(payment.amount)}`,
  reference: `No. ${count.format(payment.number)}`,
  first: `Fraud score ${scoreText(payment.classical)}`,
  ...rest,
});

const moments: HeroMoment[] = [
  moment(caught, { name: "A fraud, checked twice", firstDetail: "Not sure, so ask again", mark: "QSVM", outcome: `Second opinion ${percent.format(caught.quantum ?? 0)}`, outcomeDetail: "Flagged. It was fraud." }),
  moment(ordinary, { name: "An ordinary payment", firstDetail: "Clearly low risk", mark: "OK", outcome: "Payment cleared", outcomeDetail: "It was genuine." }),
  moment(certain, { name: "A clear fraud", firstDetail: "Clearly high risk", mark: "!", outcome: "Sent to an analyst", outcomeDetail: "It was fraud." }),
];

const endings = ["a second opinion.", "a closer look.", "a clear reason."];

export function HeroSection() {
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const current = moments[index];

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const context = gsap.context(() => {
      gsap.from("[data-hero-char]", { yPercent: 90, rotateX: -95, transformOrigin: "50% 100%", duration: 1.2, ease: "expo.out", stagger: 0.02, delay: 0.2 });
      gsap.from("[data-hero-in]", { y: 28, duration: 1.2, ease: "expo.out", stagger: 0.08, delay: 0.2 });
      gsap.to("[data-hero-copy]", { y: -70, opacity: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom 20%", scrub: 0.6 } });
    }, root);
    return () => context.revert();
  }, []);

  return (
    <section id="top" ref={root} className="relative flex min-h-[max(100svh,680px)] flex-col overflow-hidden">
      <div className="nc-container flex flex-1 flex-col items-center gap-10 pb-10 pt-32 lg:grid lg:grid-cols-[1.1fr_0.9fr] lg:pb-0 lg:pt-24">
        <div data-hero-copy className="order-2 w-full max-w-[640px] lg:order-1">
          <div data-hero-in>
            <Caption className="mb-7 flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-8 bg-stone" />
              Hybrid quantum fraud detection
            </Caption>
          </div>
          <h1 aria-label="Give uncertain transactions a second opinion." className="nc-display m-0 text-[clamp(2.6rem,5.2vw,5rem)] !leading-[1.02] !tracking-[-0.02em] text-ink">
            <span aria-hidden="true" className="block">
              {"Give uncertain transactions".split(" ").map((word) => (
                <span key={word}>
                  <span className="inline-block whitespace-nowrap [perspective:900px]">
                    {[...word].map((letter, position) => <span key={position} data-hero-char className="inline-block">{letter}</span>)}
                  </span>{" "}
                </span>
              ))}
            </span>
            <span aria-hidden="true" className="block min-h-[1.04em] whitespace-nowrap text-subtle">
              <TypedPhrase phrases={endings} delay={4200} />
            </span>
          </h1>
          <p data-hero-in className="mb-0 mt-8 max-w-md text-[17px] leading-relaxed text-muted lg:text-lg">
            A fast model checks every card payment. When it isn&apos;t sure, a quantum model running on a simulator takes a second look, and an analyst makes the final call.
          </p>
          <div data-hero-in className="mt-10 flex flex-wrap items-center gap-4">
            <CtaLink href="/overview">Open dashboard</CtaLink>
            <CtaLink href="#features" variant="outline">Explore the platform</CtaLink>
          </div>
        </div>
        <div className="order-1 flex w-full justify-center pr-[4%] sm:pr-[12%] lg:order-2">
          <HeroCard moment={current} onNext={() => setIndex((value) => (value + 1) % moments.length)} />
        </div>
      </div>
      <div data-hero-copy className="nc-container flex items-end justify-between gap-6 pb-8">
        <div className="flex flex-wrap items-end gap-x-6 gap-y-1">
          <div>
            <p className="m-0 text-[12px] tabular-nums text-subtle">{index + 1} of {moments.length}, real test payment</p>
            <p className="nc-display m-0 mt-1.5 text-[1.65rem] text-ink">{current.name}</p>
          </div>
          <p className="m-0 pb-0.5 font-mono text-[12px] text-subtle">{current.detail}</p>
        </div>
        <p className="m-0 hidden text-[13px] text-subtle lg:block">Drag to turn. Click for the next payment.</p>
        <a href="#about" aria-label="Scroll to the next section" className="hidden h-12 w-12 items-center justify-center rounded-full border border-stone text-subtle transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-canvas sm:flex">
          <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" /></svg>
        </a>
      </div>
    </section>
  );
}
