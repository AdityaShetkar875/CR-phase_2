"use client";

import Link from "next/link";
import { ImbalanceGrid, Stats, TestBars } from "@/components/landing/numbers";
import { Caption, CtaLink, GridLines, Headline, sectionTitle } from "@/components/landing/fx";
import { useScrollReveal } from "@/components/landing/use-reveal";
import { HeatmapChart } from "@/components/charts/charts";
import { CircuitLegend, circuitMapLabel } from "@/components/charts/circuit-legend";
import { ModelBadge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableScroll } from "@/components/ui/table";
import type { ReadResponse, RunEvidence } from "@/lib/api";
import { count, inr, percent, smallPercent } from "@/lib/format";

export function MeasuredResultsSection({
  evidence,
  evidenceLoading,
  sampleComparison,
  sampleKernel,
  sampleCircuits,
}: {
  evidence: RunEvidence | undefined;
  evidenceLoading: boolean;
  sampleComparison: ReadResponse<"/api/models/comparison"> | undefined;
  sampleKernel: ReadResponse<"/api/diagnostics/kernel"> | undefined;
  sampleCircuits: ReadResponse<"/api/diagnostics/circuits"> | undefined;
}) {
  const { ref: diagRef, visible: diagVisible } = useScrollReveal(false);
  const xgbOnly = evidence?.benchmark.find((row) => row.routing_budget === 0);
  const cascade =
    evidence?.benchmark.find((row) => row.routing_budget > 0 && row.selected) ??
    evidence?.benchmark.find((row) => row.routing_budget > 0);

  return (
    <>
      <section id="results" className="relative scroll-mt-16 py-28 lg:py-40">
        <GridLines />
        <div className="nc-container relative">
          <Caption>The numbers</Caption>
          <Headline text="Measured, not promised." className={sectionTitle} />
          <Stats />
          <ImbalanceGrid />
          <div className="mt-6 rounded-3xl border border-rule bg-surface p-7 sm:p-10 lg:p-14">
          {evidence && xgbOnly && cascade ? (
            <div className="space-y-10">
              <TestBars
                transactions={evidence.test_transactions}
                frauds={evidence.test_fraud}
                xgb={xgbOnly.metrics}
                hybrid={cascade.metrics}
              />

              <TableScroll label="Measured benchmark results">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Policy</TableHead>
                      <TableHead>Family</TableHead>
                      <TableHead>Fraud recall</TableHead>
                      <TableHead>Average precision</TableHead>
                      <TableHead>Alert volume</TableHead>
                      <TableHead>Test FPR</TableHead>
                      <TableHead>Reference cost</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[
                      { label: "XGBoost only (0% routed)", family: "classical" as const, row: xgbOnly },
                      {
                        label: `Cascade (${percent.format(cascade.routing_budget)} budget)`,
                        family: "cascade" as const,
                        row: cascade,
                      },
                    ].map(({ label, family, row }) => (
                      <TableRow key={label}>
                        <TableCell className="font-medium text-ink">{label}</TableCell>
                        <TableCell>
                          <ModelBadge family={family} />
                        </TableCell>
                        <TableCell className="font-mono">{percent.format(row.metrics.recall)}</TableCell>
                        <TableCell className="font-mono">{row.metrics.average_precision.toFixed(4)}</TableCell>
                        <TableCell className="font-mono">{count.format(row.metrics.alerts)}</TableCell>
                        <TableCell className="font-mono">{smallPercent.format(row.metrics.false_positive_rate)}</TableCell>
                        <TableCell className="font-mono">{inr.format(row.test_cost_inr)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableScroll>

              <div className="flex flex-wrap items-center justify-between gap-4 text-[14px] text-subtle">
                <span>From run {evidence.run.run_id}, seed {evidence.run.seed}. The quantum model runs on a simulator.</span>
                <CtaLink href="/comparison" variant="outline">See the full comparison</CtaLink>
              </div>
            </div>
          ) : evidenceLoading ? (
            <div className="space-y-3">
              <p className="nc-display text-[1.6rem] text-ink m-0">Results load from the active run…</p>
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : (
            <div className="space-y-3">
              <p className="nc-display m-0 text-[1.6rem] text-ink">
                Results load from the active run
              </p>
              <p className="text-sm text-muted m-0">
                No active published run is currently available from the API. Start the backend with a
                published bundle to display held-out fraud recall, average precision, alert volume,
                and cost figures, or inspect{" "}
                <Link href="/comparison" className="text-accent underline underline-offset-4">
                  sample placeholder fixtures in the dashboard
                </Link>
                .
              </p>
              {sampleComparison && (
                <p className="font-mono text-[11px] text-[var(--nc-stub-ink)] m-0">
                  Placeholder mode active ({sampleComparison.run_id}) — illustrative values stay in
                  the workspace behind the Placeholder data notice.
                </p>
              )}
            </div>
          )}
          </div>
        </div>
      </section>

      {/* Quantum diagnostics preview */}
      <section ref={diagRef} id="diagnostics-preview" className="pb-28 lg:pb-40">
        <div className="nc-container">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <Headline text="Look inside the quantum model." className="max-w-[18ch] text-[clamp(1.9rem,3.2vw,2.9rem)] text-ink" />
            <CtaLink href="/diagnostics" variant="outline">Open diagnostics</CtaLink>
          </div>

          {evidence?.kernel ? (
            <div className="grid items-start gap-6 lg:grid-cols-2">
              {diagVisible ? (
                <HeatmapChart
                  matrix={evidence.kernel.matrix}
                  classes={evidence.kernel.classes}
                  description={`Transaction similarities from the ${circuitMapLabel(evidence.kernel.name)} map in run ${evidence.run.run_id}.`}
                />
              ) : (
                <Skeleton className="h-[360px] w-full" />
              )}
              <div className="section-card m-0 space-y-5">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h3 className="nc-display m-0 text-[1.4rem] text-ink">
                      Feature-map circuits
                    </h3>
                    <ModelBadge family="quantum" label="QSVM Simulator" />
                  </div>
                  <p className="text-sm text-muted m-0">
                    Each feature map encodes transaction features into a quantum circuit. These
                    depths show how many gate layers each map requires on a simulated line of qubits.
                  </p>
                </div>
                <TableScroll label="Measured circuits">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Map</TableHead>
                        <TableHead>Qubits</TableHead>
                        <TableHead>Raw depth</TableHead>
                        <TableHead>Transpiled depth</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {evidence.circuits.map((c) => (
                        <TableRow key={c.name}>
                          <TableCell className="font-mono">{circuitMapLabel(c.name)}</TableCell>
                          <TableCell className="font-mono">{c.width}</TableCell>
                          <TableCell className="font-mono">{c.depth}</TableCell>
                          <TableCell className="font-mono">{c.transpiled_depth}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableScroll>
                <CircuitLegend names={evidence.circuits.map((c) => c.name)} />
              </div>
            </div>
          ) : sampleKernel || sampleCircuits ? (
            <div className="grid items-start gap-6 lg:grid-cols-2">
              {sampleKernel &&
                (diagVisible ? (
                  <HeatmapChart
                    matrix={sampleKernel.data.matrix}
                    classes={sampleKernel.data.classes}
                    description="Sample data illustrating how a kernel compares pairs of transactions."
                  />
                ) : (
                  <Skeleton className="h-[360px] w-full" />
                ))}
              {sampleCircuits && (
                <div className="section-card m-0 space-y-5">
                  <h3 className="nc-display m-0 text-[1.4rem] text-ink">
                    Placeholder circuit register
                  </h3>
                  <p className="text-sm text-muted mb-4">
                    Sample artifact summary showing circuit width, depth, and gate count.
                  </p>
                  <TableScroll label="Sample circuits">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Circuit</TableHead>
                          <TableHead>Qubits</TableHead>
                          <TableHead>Raw depth</TableHead>
                          <TableHead>Gates</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {sampleCircuits.data.circuits.map((c) => (
                          <TableRow key={c.name}>
                            <TableCell className="font-mono">{circuitMapLabel(c.name)}</TableCell>
                            <TableCell className="font-mono">{c.width}</TableCell>
                            <TableCell className="font-mono">{c.depth}</TableCell>
                            <TableCell className="font-mono">{c.gates}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableScroll>
                  <CircuitLegend names={sampleCircuits.data.circuits.map((c) => c.name)} transpiled={false} />
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-3xl border border-rule bg-surface p-8 text-[15px] text-muted">
              Kernel heatmaps and circuit diagnostics load from the active run or sample artifacts
              when the API is running.
            </div>
          )}
        </div>
      </section>
    </>
  );
}
