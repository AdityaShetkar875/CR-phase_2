"use client";

import { createContext, useContext, useState, type FormEvent, type ReactNode } from "react";
import useSWR from "swr";

import { PlaceholderBanner } from "@/components/common/placeholder-banner";
import { Button } from "@/components/ui/button";
import { CheckIcon } from "@/components/ui/icons";
import { benchmarks, type DatasetId } from "@/lib/benchmarks";
import { readActiveRun, readEvidence, type PublishedRun } from "@/lib/api";

type Mode = "stub" | "live";

interface WorkspaceContextValue {
  dataset: DatasetId;
  setDataset: (dataset: DatasetId) => void;
  mode: Mode;
  runId: string;
  runInput: string;
  activeRun: PublishedRun | undefined;
  sampleOffered: boolean;
  setModeChoice: (mode: Mode) => void;
  setRunInput: (value: string) => void;
  submitRun: (event: FormEvent<HTMLFormElement>) => void;
}

const Workspace = createContext<WorkspaceContextValue>({
  dataset: "ulb",
  setDataset: () => {},
  mode: "live",
  runId: "active",
  runInput: "active",
  activeRun: undefined,
  sampleOffered: false,
  setModeChoice: () => {},
  setRunInput: () => {},
  submitRun: () => {},
});

export function EvidenceSourceProvider({ children }: { children: ReactNode }) {
  const [modeChoice, setModeChoice] = useState<Mode>();
  const { data: activeRun, error: runError } = useSWR("active-score-run", readActiveRun, { shouldRetryOnError: false });
  const mode: Mode = modeChoice ?? "live";
  // Sample data is only for developing without a published run. Visitors never see it by default.
  const sampleOffered = !activeRun && Boolean(runError || modeChoice === "stub");
  const [dataset, setDataset] = useState<DatasetId>("ulb");
  const [runId, setRunId] = useState("active");
  const [runInput, setRunInput] = useState("active");

  function submitRun(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setRunId(runInput.trim() || "active");
  }

  return (
    <Workspace.Provider
      value={{ dataset, setDataset, mode, runId, runInput, activeRun, sampleOffered, setModeChoice, setRunInput, submitRun }}
    >
      {children}
    </Workspace.Provider>
  );
}

export function DatasetSwitch() {
  const { dataset, setDataset } = useEvidenceSource();
  return (
    <div className="actions m-0" role="group" aria-label="Dataset">
      {(Object.keys(benchmarks) as DatasetId[]).map((id) => (
        <Button
          key={id}
          size="sm"
          variant={dataset === id ? "primary" : "secondary"}
          aria-pressed={dataset === id}
          onClick={() => setDataset(id)}
        >
          {benchmarks[id].label}
        </Button>
      ))}
    </div>
  );
}

export function EvidenceSourceControls({ scoring = false }: { scoring?: boolean }) {
  const { dataset, mode, runId, runInput, activeRun, sampleOffered, setModeChoice, setRunInput, submitRun } =
    useEvidenceSource();

  if (!scoring && dataset === "ieee") {
    return (
      <div className="mb-8 rounded-2xl border border-rule bg-surface px-5 py-4">
        <DatasetSwitch />
      </div>
    );
  }

  return (
    <div className="mb-8 space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-rule bg-surface px-5 py-4">
        <div className="flex flex-wrap items-end gap-3">
          {!scoring && <DatasetSwitch />}
          <label className="nc-eyebrow text-subtle">
            Data source
            <select
              value={mode}
              onChange={(event) => setModeChoice(event.target.value === "live" ? "live" : "stub")}
              className="mt-1 font-sans normal-case tracking-normal text-[14px] font-medium h-10"
            >
              {sampleOffered && <option value="stub">Sample demo</option>}
              <option value="live">Published runs</option>
            </select>
          </label>
          {mode === "live" && !scoring && (
            <form onSubmit={submitRun} className="source-form">
              <label className="nc-eyebrow text-subtle">
                Published run ID
                <input
                  value={runInput}
                  maxLength={64}
                  pattern="[a-z0-9][a-z0-9_\-]{0,63}"
                  onChange={(event) => setRunInput(event.target.value)}
                  className="mt-1 font-mono normal-case tracking-normal text-[14px] h-10"
                />
              </label>
              <Button variant="secondary" size="sm" type="submit" className="h-10">
                Load run
              </Button>
            </form>
          )}
        </div>

        <dl className="m-0 hidden gap-8 lg:flex">
          {[["Dataset", "ULB fraud"], ["Second model", "QSVM simulator"], ...(activeRun ? [["Seed", String(activeRun.seed)]] : [])].map(([name, value]) => (
            <div key={name}>
              <dt className="nc-eyebrow text-subtle">{name}</dt>
              <dd className="nc-display m-0 mt-1 text-[1.1rem]">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {mode === "stub" ? (
        <PlaceholderBanner />
      ) : (
        <aside aria-label="Data notice" className="notice notice-live m-0">
          <CheckIcon className="h-4 w-4 shrink-0" />
          <strong>{scoring ? "Live scoring" : "Published run evidence"}</strong>
          <span>
            {scoring
              ? activeRun
                ? `Using ${activeRun.run_id}`
                : "Checking the active model"
              : runId === "active"
                ? "Using the active run"
                : `Requested run ${runId}`}
          </span>
        </aside>
      )}
    </div>
  );
}

export function useEvidenceSource() {
  return useContext(Workspace);
}

export function usePublishedEvidence() {
  const { mode, runId } = useEvidenceSource();
  return useSWR(mode === "live" ? ["run-evidence", runId] : null, ([, id]) => readEvidence(id), {
    shouldRetryOnError: false,
  });
}
