"use client";

import { useState } from "react";
import { TransactionCard } from "@/components/brand/transaction-card";
import { CardSwap } from "@/components/brand/card-swap";
import { Caption, Headline, sectionTitle } from "@/components/landing/fx";
import { demoCases } from "@/components/scoring/demo-cases";
import { Button } from "@/components/ui/button";
import { LANDING_SCENARIOS, scoreText } from "@/content/landing-scenarios";
import { score, type PublishedRun, type ScoreResponse } from "@/lib/api";

const testCards = LANDING_SCENARIOS.map((scenario) => ({
  id: scenario.id,
  label: scenario.title,
  render: () => <TransactionCard {...scenario} />,
}));

export function LiveTryItSection({
  apiReachable,
  activeRun,
}: {
  apiReachable: boolean;
  activeRun: PublishedRun | undefined;
}) {
  const [result, setResult] = useState<ScoreResponse | null>(null);
  const [selectedLabel, setSelectedLabel] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runDemo(index: number) {
    if (!apiReachable) return;
    const demo = demoCases[index];
    setBusy(true);
    setError(null);
    setSelectedLabel(demo.label);
    try {
      if (activeRun) {
        const features = Object.fromEntries(
          demo.features.map((value, idx) => [`V${idx + 1}`, value]),
        );
        const res = await score({
          feature_schema_id: activeRun.feature_schema_id,
          transaction: { ...features, Amount: 42.5 },
          explain: false,
          mode: "live",
        });
        setResult(res);
      } else {
        const res = await score({
          feature_schema_id: "sample-v1",
          transaction: { amount: index === 0 ? 5 : 42.5 },
          mode: "stub",
        });
        setResult(res);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not complete scoring request.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="try-it" className="scroll-mt-16 bg-sand py-28 lg:py-36">
      <div className="nc-container grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <Caption className="!text-muted">Try it</Caption>
          <Headline text="Send a payment through." className={sectionTitle} />
          <p className="m-0 mt-6 max-w-md text-[17px] leading-relaxed text-muted">
            {activeRun
              ? "The model is running now. Pick a generated payment and it returns a live score. The cards show real test payments, including one it missed."
              : apiReachable
                ? "The API is in sample mode. Pick a generated payment to see the steps. The scores are placeholders."
                : "Start the API to try this with the real model. Until then, look through these real test payments."}
          </p>
          {apiReachable ? (
            <div className="mt-8 flex flex-wrap gap-3">
              {demoCases.map((example, index) => (
                <Button key={example.label} variant={index === 1 ? "primary" : "secondary"} disabled={busy} onClick={() => void runDemo(index)}>
                  {example.label}
                </Button>
              ))}
            </div>
          ) : (
            <pre className="m-0 mt-8 w-fit rounded-xl bg-panel px-5 py-4 font-mono text-[14px] text-on-panel"><code>make dev</code></pre>
          )}
          {busy && <p role="status" className="m-0 mt-4 text-[15px] text-muted">Scoring…</p>}
          {error && <p role="alert" className="m-0 mt-4 text-[15px] text-danger">{error}</p>}
          {result && <Button variant="ghost" size="sm" className="mt-5" onClick={() => setResult(null)}>Back to the test payments</Button>}
        </div>
        <div className="min-w-0" aria-live="polite">
          {result ? (
              <TransactionCard
                title={selectedLabel || "Scored transaction"}
                reference={result.mode === "live" ? `Request ${result.request_id.slice(0, 10)}` : "Sample request"}
                note="Generated input"
                amount={42.5}
                detail={result.mode === "live" ? `Final score ${scoreText(result.final_score)}` : undefined}
                source={result.mode === "live" ? `Live model · ${result.bundle_id}` : "Sample response, not measured"}
                classicalScore={result.classical.score}
                bandStatus={
                  result.route === "quantum_rescored"
                    ? "Inside band"
                    : result.route === "classical_fallback"
                      ? "Fallback path"
                      : "Outside band"
                }
                quantumScore={result.quantum?.score ?? null}
                quantumStatus={
                  result.quantum
                    ? `${(result.quantum.score * 100).toFixed(1)}%`
                    : result.fallback_reason ?? "Skipped"
                }
                decision={result.decision}
                route={result.route}
                fallbackReason={result.fallback_reason}
                tone={
                  result.route === "quantum_rescored"
                    ? "borderline"
                    : result.route === "classical_fallback"
                      ? "fallback"
                      : result.decision === "review"
                        ? "high"
                        : "clear"
                }
                compact
              />
          ) : (
            <CardSwap items={testCards} width={430} />
          )}
        </div>
      </div>
    </section>
  );
}
