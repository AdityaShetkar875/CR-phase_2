"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Caption, CtaLink, Headline, prefersReducedMotion, Reveal, sectionTitle } from "@/components/landing/fx";
import { WorkspaceIcon, type WorkspaceIconName } from "@/components/ui/icons";
import { cn } from "@/components/ui/utils";
import { paymentName, testPayments } from "@/content/landing-scenarios";
import { actionLabels } from "@/lib/assistant";
import { percent } from "@/lib/format";

const { caught } = testPayments;

const questions = ["Why was this payment flagged?", "What did the second opinion change?", "Which cases should I check first?"];

const capabilities: [WorkspaceIconName, string, string, string][] = [
  ["scoring", "Reasons for a score", "The features that raised or lowered it.", "/scoring"],
  ["search", "Similar past payments", "The closest matches the quantum model used.", "/scoring"],
  ["reduction", "What if?", "Change a value and score it again.", "/scoring"],
  ["data", "CSV batches", "Score a file and sort it by risk.", "/scoring"],
  ["cases", "PDF case report", "Evidence, notes and decision in one file.", "/cases"],
  ["budget", "Workload planning", "Match reviews to your team's time.", "/budget"],
  ["monitoring", "Drift warnings", "Know when payment patterns change.", "/monitoring"],
  ["diagnostics", "Circuit details", "Depth, noise and similarity charts.", "/diagnostics"],
];

/** Leans gently toward the pointer. */
function Tilt({ className, children }: { className: string; children: React.ReactNode }) {
  const card = useRef<HTMLDivElement>(null);
  function lean(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || prefersReducedMotion() || !card.current) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    card.current.style.transform = `perspective(1200px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;
  }
  return (
    <div onPointerMove={lean} onPointerLeave={() => { if (card.current) card.current.style.transform = ""; }} className="h-full">
      <div ref={card} className={cn("flex h-full flex-col rounded-3xl p-7 transition-transform duration-300 ease-out sm:p-10", className)}>{children}</div>
    </div>
  );
}

function TypedQuestion() {
  const [text, setText] = useState(questions[0]);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let current = 0;
    let length = questions[0].length;
    let wait = 40;
    const timer = window.setInterval(() => {
      if (wait > 0) { wait -= 1; return; }
      if (length >= questions[current].length) {
        current = (current + 1) % questions.length;
        length = 0;
      }
      length += 1;
      setText(questions[current].slice(0, length));
      if (length === questions[current].length) wait = 50;
    }, 55);
    return () => window.clearInterval(timer);
  }, []);
  return <span aria-hidden="true">{text}<span className="nc-caret" /></span>;
}

export function Intelligence() {
  return (
    <section id="assistant" className="scroll-mt-16 py-28 lg:py-40">
      <div className="nc-container">
        <Caption>Assistant</Caption>
        <Headline text="Explains the score. Never changes it." className={cn(sectionTitle, "max-w-[18ch]")} />
        <div className="mt-16 grid gap-6 lg:grid-cols-2">
          <Reveal className="h-full">
            <Tilt className="border border-rule bg-surface text-ink">
              <h3 className="nc-display m-0 text-[2rem]">Suggested verdicts</h3>
              <p className="m-0 mt-4 max-w-md text-[16px] leading-relaxed text-muted">Each scored payment can come with a short written verdict: what to do, why, and what the model can&apos;t know.</p>
              <div className="mt-8 flex-1 rounded-2xl border border-rule bg-elevated p-6">
                <div className="flex items-center justify-between gap-3">
                  <p className="nc-display m-0 text-[1.35rem]">{actionLabels[caught.verdict.action as keyof typeof actionLabels]}</p>
                  <span className="text-[13px] text-subtle">{paymentName(caught)}</span>
                </div>
                <p className="m-0 mt-3 text-[15px] leading-relaxed text-muted">The first score was {percent.format(caught.classical)}, inside the uncertain range. The second opinion was {percent.format(caught.quantum ?? 0)}. Together they give {percent.format(caught.final)}, above the {percent.format(caught.threshold)} review threshold.</p>
                <p className="m-0 mt-4 border-t border-rule-strong pt-4 text-[14px] text-subtle">Next step: {caught.verdict.next_step}</p>
              </div>
              <div className="mt-8"><CtaLink href="/stream">See verdicts</CtaLink></div>
            </Tilt>
          </Reveal>
          <Reveal className="h-full" delay={0.1}>
            <Tilt className="bg-panel text-on-panel">
              <h3 className="nc-display m-0 text-[2rem]">Ask about any case</h3>
              <p className="m-0 mt-4 max-w-md text-[16px] leading-relaxed text-stone">Open the chat beside your work. It answers from the results on your screen and can remember the notes you choose to save.</p>
              <div className="mt-8 flex-1 rounded-2xl bg-panel-2 p-6">
                <div className="flex min-h-14 items-center rounded-xl border border-[#5a6b7b] px-4 text-[16px]"><TypedQuestion /></div>
                <ul className="m-0 mt-6 list-none space-y-3 p-0 text-[15px] text-stone">
                  {["Can't change a score or close a case", "Marks any figure that doesn't match the model", "Never sends features V1 to V28 to the AI"].map((item) => (
                    <li key={item} className="flex gap-3">
                      <svg viewBox="0 0 16 16" className="mt-1 h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 8.5 3.2 3.2L13 5" /></svg>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-8"><CtaLink href="/overview" variant="light">Open the workspace</CtaLink></div>
            </Tilt>
          </Reveal>
        </div>
        <ul className="m-0 mt-6 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {capabilities.map(([icon, title, body, href]) => (
            <li key={title}>
              <Link href={href} className="nc-fill-card block h-full p-6">
                <WorkspaceIcon name={icon} className="h-6 w-6" />
                <span className="nc-display mt-8 block text-[1.3rem]">{title}</span>
                <span className="mt-1.5 block text-[14.5px] text-subtle">{body}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
