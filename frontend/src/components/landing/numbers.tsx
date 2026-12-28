"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/components/landing/fx";

const count = new Intl.NumberFormat("en-US");

const stats: [number, string, string][] = [
  [284807, "payments in the dataset", "Real and anonymised, from ULB"],
  [492, "of them were fraud", "That is 0.172%, or about 1 in 580"],
  [56962, "kept back for testing", "Later payments the models never saw"],
  [5, "training runs compared", "To check the result wasn't luck"],
];

export function Stats() {
  const root = useRef<HTMLDListElement>(null);
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((element) => {
        const counter = { value: 0 };
        const goal = Number(element.dataset.count);
        gsap.to(counter, {
          value: goal,
          duration: 1.6,
          ease: "power3.out",
          onUpdate: () => { element.textContent = count.format(Math.round(counter.value)); },
          scrollTrigger: { trigger: element, start: "top 90%", once: true },
        });
      });
    }, root);
    return () => context.revert();
  }, []);
  return (
    <dl ref={root} className="m-0 mt-16 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:mt-24 lg:grid-cols-4">
      {stats.map(([value, label, note]) => (
        <div key={label} className="flex flex-col border-t border-stone pt-6">
          <dt className="order-2 mt-4 text-[16px] font-medium text-ink">{label}</dt>
          <dd className="nc-display order-1 m-0 text-[clamp(2.6rem,4.6vw,4.2rem)] !leading-none tabular-nums text-ink"><span data-count={value}>{count.format(value)}</span></dd>
          <dd className="order-3 m-0 mt-1 text-[15px] text-subtle">{note}</dd>
        </div>
      ))}
    </dl>
  );
}

const frauds = new Set([214, 742]);

export function ImbalanceGrid() {
  return (
    <div className="mt-24 grid items-center gap-10 rounded-3xl border border-rule bg-surface p-7 sm:p-10 lg:grid-cols-2 lg:gap-16 lg:p-14">
      <div>
        <h3 className="nc-display m-0 text-[clamp(1.8rem,2.8vw,2.6rem)] text-ink">99.83% accuracy can still catch zero frauds.</h3>
        <p className="m-0 mt-5 max-w-md text-[17px] leading-relaxed text-muted">Fraud is so rare that a rule clearing every payment would look almost perfect. So we count the frauds caught and the false alerts instead.</p>
      </div>
      <div>
        <div role="img" aria-label="1,000 dots standing for payments, with about 2 marked as fraud" className="grid grid-cols-[repeat(40,minmax(0,1fr))] gap-[3px]">
          {Array.from({ length: 1000 }, (_, index) => <span key={index} className={frauds.has(index) ? "aspect-square scale-150 rounded-full bg-[var(--nc-risk)]" : "aspect-square rounded-full bg-[var(--nc-chart-soft)]"} />)}
        </div>
        <p className="m-0 mt-4 text-[14px] text-subtle">In every 1,000 payments, about 2 are fraud.</p>
      </div>
    </div>
  );
}

type Metrics = { true_positives: number; false_positives: number; average_precision: number };

export function TestBars({ transactions, frauds: total, xgb, hybrid }: { transactions: number; frauds: number; xgb: Metrics; hybrid: Metrics }) {
  const root = useRef<HTMLDivElement>(null);
  const same = xgb.true_positives === hybrid.true_positives;
  useLayoutEffect(() => {
    if (prefersReducedMotion() || !root.current) return;
    const context = gsap.context(() => {
      gsap.from("[data-fill-bar]", { scaleX: 0, transformOrigin: "0 50%", duration: 1.5, ease: "expo.out", stagger: 0.15, scrollTrigger: { trigger: root.current, start: "top 75%", once: true } });
    }, root);
    return () => context.revert();
  }, []);
  return (
    <div ref={root} className="grid items-start gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
      <div>
        <h3 className="nc-display m-0 text-[clamp(1.8rem,2.8vw,2.6rem)] text-ink">{same ? "Same frauds caught, with or without quantum." : "XGBoost and the hybrid on the same test."}</h3>
        <p className="m-0 mt-5 max-w-md text-[17px] leading-relaxed text-muted">
          Both were tested on {count.format(transactions)} payments with {count.format(total)} frauds. The results are very close, so we don&apos;t claim a quantum advantage.
        </p>
      </div>
      <div className="space-y-9">
        {([["XGBoost only", xgb, "bg-[var(--nc-model-classical)]"], ["XGBoost with second opinion", hybrid, "bg-[var(--nc-model-cascade)]"]] as const).map(([name, metrics, fill]) => (
          <div key={name}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <p className="nc-display m-0 text-[1.5rem] text-ink">{name}</p>
              <p className="m-0 font-mono text-[15px] text-ink">{metrics.true_positives} of {total} caught</p>
            </div>
            <div aria-hidden="true" className="mt-4 h-3 overflow-hidden rounded-full bg-sand"><div data-fill-bar className={`h-full rounded-full ${fill}`} style={{ width: `${(metrics.true_positives / total) * 100}%` }} /></div>
            <p className="m-0 mt-3 text-[15px] text-subtle">{metrics.false_positives} false alerts, average precision {metrics.average_precision.toFixed(3)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
