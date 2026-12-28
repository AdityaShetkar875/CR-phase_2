"use client";

import useSWR from "swr";
import { Features } from "@/components/landing/features";
import { HeroSection } from "@/components/landing/hero-section";
import { Intelligence } from "@/components/landing/intelligence";
import { LiveTryItSection } from "@/components/landing/live-try-it";
import { MeasuredResultsSection } from "@/components/landing/measured-results";
import { Statement } from "@/components/landing/statement";
import { Faq, Trust } from "@/components/landing/trust";
import { UnderTheHood } from "@/components/landing/under-the-hood";
import { Workflow } from "@/components/landing/workflow";
import { readActiveRun, readApi, readEvidence } from "@/lib/api";

export default function LandingPage() {
  const activeRun = useSWR("landing-active-run", readActiveRun, { shouldRetryOnError: false });
  const datasets = useSWR("/api/datasets", () => readApi("/api/datasets"), {
    shouldRetryOnError: false,
  });
  const evidence = useSWR(
    activeRun.data ? ["landing-evidence", activeRun.data.run_id] : null,
    ([, runId]) => readEvidence(runId),
    { shouldRetryOnError: false },
  );

  const apiReachable = Boolean(datasets.data || activeRun.data);
  const sampleMode = Boolean(datasets.data && !activeRun.data);
  const sampleComparison = useSWR(
    sampleMode ? "/api/models/comparison" : null,
    () => readApi("/api/models/comparison"),
    { shouldRetryOnError: false },
  );
  const sampleKernel = useSWR(
    sampleMode ? "/api/diagnostics/kernel" : null,
    () => readApi("/api/diagnostics/kernel"),
    { shouldRetryOnError: false },
  );
  const sampleCircuits = useSWR(
    sampleMode ? "/api/diagnostics/circuits" : null,
    () => readApi("/api/diagnostics/circuits"),
    { shouldRetryOnError: false },
  );

  return (
    <>
      <HeroSection />
      <Statement />
      <Features />
      <Workflow />
      <Intelligence />
      <UnderTheHood />
      <LiveTryItSection apiReachable={apiReachable} activeRun={activeRun.data} />
      <MeasuredResultsSection
        evidence={evidence.data}
        evidenceLoading={activeRun.isLoading || (Boolean(activeRun.data) && evidence.isLoading)}
        sampleComparison={sampleComparison.data}
        sampleKernel={sampleKernel.data}
        sampleCircuits={sampleCircuits.data}
      />
      <Trust />
      <Faq />
    </>
  );
}
