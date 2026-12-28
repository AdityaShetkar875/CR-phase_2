"use client";

import { useState } from "react";
import { Caption, Headline, Reveal } from "@/components/landing/fx";
import { cn } from "@/components/ui/utils";

const promises = [
  ["The models decide", "The AI writes explanations. It can't change a score, clear a flag or close a case."],
  ["Figures are checked", "If the AI quotes a number that isn't in the model's results, the workspace marks it."],
  ["Features stay private", "The 28 anonymised features are never sent to the language model."],
  ["Nothing waits forever", "The second opinion has a 20 ms limit. If it runs over, the first model's decision stands."],
  ["Tested on later payments", "Models learn from earlier payments and are tested on later ones, with thresholds fixed first."],
  ["No quantum hype", "The hybrid and XGBoost caught the same number of frauds in testing. We say so."],
];

const questions = [
  ["Is the quantum model better than XGBoost?", "Not at catching more fraud. On the held-out test data both caught 56 of 75 frauds. Across five training runs the hybrid ranked payments slightly better on average, with an average precision of 0.796 against 0.791. That gap is too small to claim an advantage."],
  ["Does it run on a real quantum computer?", "No. The quantum circuit is simulated on an ordinary computer."],
  ["Why not send every payment for a second opinion?", "Most payments get a clear answer from the first model. In the test data, about 0.9% fell in the uncertain range, so the extra work goes only where it might matter."],
  ["Can it block a payment by itself?", "No. It flags payments for review. An analyst makes the decision."],
  ["What data was it trained on?", "The public ULB credit card dataset: 284,807 real, anonymised payments made over two days in 2013, of which 492 were fraud."],
  ["Can a bank use it today?", "Not yet. It is a research prototype tested mainly on one historical dataset. It would need recent data and further testing first."],
];

export function Trust() {
  return (
    <section id="trust" className="bg-panel py-28 text-on-panel lg:py-40">
      <div className="nc-container">
        <Caption className="!text-stone">Built to be trusted</Caption>
        <Headline text="Careful with data, honest about results." className="mt-8 max-w-[20ch] text-[clamp(2.1rem,4vw,3.6rem)]" />
        <ul className="m-0 mt-16 grid list-none gap-px overflow-hidden rounded-3xl bg-[#47525c] p-0 sm:grid-cols-2 lg:grid-cols-3">
          {promises.map(([title, body]) => (
            <li key={title} className="bg-panel p-8 transition-colors duration-500 hover:bg-panel-2 lg:p-10">
              <h3 className="nc-display m-0 text-[1.6rem]">{title}</h3>
              <p className="m-0 mt-4 text-[16px] leading-relaxed text-stone">{body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="py-28 lg:py-40">
      <div className="nc-container grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Caption>Questions</Caption>
          <Headline text="Straight answers." className="mt-8 text-[clamp(2.1rem,4vw,3.6rem)] text-ink" />
        </div>
        <Reveal>
          <ul className="m-0 list-none border-b border-rule-strong p-0">
            {questions.map(([question, answer], index) => {
              const shown = open === index;
              return (
                <li key={question} className="border-t border-rule-strong">
                  <h3 className="m-0">
                    <button type="button" aria-expanded={shown} aria-controls={`answer-${index}`} onClick={() => setOpen(shown ? -1 : index)} className="flex w-full items-center justify-between gap-6 py-6 text-left text-ink">
                      <span className="nc-display text-[clamp(1.25rem,2vw,1.65rem)]">{question}</span>
                      <span aria-hidden="true" className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-stone transition-[rotate,background-color,color] duration-500 ease-snap", shown && "rotate-45 bg-ink text-canvas")}>
                        <svg viewBox="0 0 12 12" className="h-3 w-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"><path d="M6 1.5v9M1.5 6h9" /></svg>
                      </span>
                    </button>
                  </h3>
                  <div id={`answer-${index}`} inert={!shown} className={cn("grid transition-[grid-template-rows,opacity] duration-500 ease-[var(--nc-ease)] motion-reduce:transition-none", shown ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                    <p className="m-0 overflow-hidden text-[16px] leading-relaxed text-muted"><span className="block max-w-xl pb-7">{answer}</span></p>
                  </div>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
