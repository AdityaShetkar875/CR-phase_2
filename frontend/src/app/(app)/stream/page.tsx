"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import useSWR from "swr";
import { BatchVerdicts } from "@/components/assistant/verdict";
import { useEvidenceSource } from "@/components/common/evidence-source";
import { PageIntro } from "@/components/common/page-intro";
import { ResourceState } from "@/components/common/resource-state";
import { KpiStrip } from "@/components/dashboard/primitives";
import { maxBatchRows, maxCsvSize, parseTransactions, readCsvStart } from "@/components/scoring/transaction-csv";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableScroll } from "@/components/ui/table";
import { recordScore, timedScore } from "@/lib/activity";
import type { ScoreResponse } from "@/lib/api";
import type { SavedVerdicts } from "@/lib/assistant";
import { count, percent } from "@/lib/format";

/** Demo entries have a recorded result. Rows from an uploaded CSV have a line number instead. */
type Entry = { transaction: Record<string, number>; result?: ScoreResponse; line?: number };
type Upload = { name: string; entries: Entry[]; shortened: boolean };
type Row = { number: number; transaction: Record<string, number>; amount: number; result: ScoreResponse };
const speeds = { Slow: 2000, Normal: 1000, Fast: 300 } as const;

async function loadRecording() {
  const recording = await import("@/content/stream-recording.json");
  return recording.default.entries as Entry[];
}

async function loadVerdicts() {
  return (await import("@/content/stream-verdicts.json")).default as SavedVerdicts;
}

export default function StreamPage() {
  const { activeRun } = useEvidenceSource();
  const recording = useSWR("stream-recording", loadRecording, { revalidateOnFocus: false });
  const savedVerdicts = useSWR("stream-verdicts", loadVerdicts, { revalidateOnFocus: false });
  const [choice, setChoice] = useState<"live" | "recorded">();
  const [speed, setSpeed] = useState<keyof typeof speeds>("Normal");
  const [playing, setPlaying] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState("");
  const [upload, setUpload] = useState<Upload>();
  const picker = useRef<HTMLInputElement>(null);
  const source = upload ? "live" : choice ?? (activeRun ? "live" : "recorded");
  const entries = upload?.entries ?? recording.data;
  const unit = upload ? "Line" : "Transaction";
  const next = rows.length;
  const finished = entries !== undefined && next >= entries.length;
  const running = playing && !finished;
  const schema = activeRun?.feature_schema_id;

  useEffect(() => {
    if (!running || !entries) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const { transaction, result: recorded, line } = entries[next];
      const number = line ?? next + 1;
      try {
        let result = recorded;
        let responseMs: number | undefined;
        if (source === "live" || !result) {
          if (!schema) throw new Error(`The scoring API is offline. ${line ? "Your CSV needs it, so try again later." : "Switch to the recorded run to continue."}`);
          ({ result, responseMs } = await timedScore({ feature_schema_id: schema, transaction, mode: "live", explain: true }));
        }
        if (cancelled) return;
        const scored = result;
        setRows((previous) => [...previous, { number, transaction, amount: transaction.Amount, result: scored }]);
        const problem = recordScore({ transaction, result, origin: line ? `Stream CSV line ${line}` : `Stream transaction ${number}`, recorded: source === "recorded", responseMs });
        if (problem) setError(problem);
      } catch (failure) {
        if (cancelled) return;
        setPlaying(false);
        setError(failure instanceof Error ? failure.message : "The stream stopped.");
      }
    }, speeds[speed]);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [entries, next, running, schema, source, speed]);

  function restart(replacement?: Upload) {
    setPlaying(false);
    setRows([]);
    setError("");
    setUpload(replacement);
  }

  async function openCsv(file: File) {
    if (!activeRun) return;
    try {
      const csv = await readCsvStart(file);
      const parsed = parseTransactions(csv, activeRun.feature_names, true);
      const shortened = file.size > maxCsvSize || csv.trimEnd().split(/\r?\n/).length > parsed.at(-1)!.line;
      restart({ name: file.name, entries: parsed, shortened });
    } catch (failure) {
      restart();
      // Clear the picker so the same file can be chosen again after a fix.
      if (picker.current) picker.current.value = "";
      setError(`${file.name} was not loaded. ${failure instanceof Error ? failure.message : "The file could not be read."}`);
    }
  }

  const flagged = rows.filter((row) => row.result.decision === "review").length;
  const rescored = rows.filter((row) => row.result.route === "quantum_rescored").length;
  const latest = rows.at(-1);

  return (
    <>
      <PageIntro
        eyebrow="Analyst desk"
        title="Live transaction stream"
        description="Watch transactions arrive one at a time, from the demo set or your own CSV. Each one is cleared, sent to the QSVM for a second opinion, or flagged for an analyst."
      />
      {recording.error || !entries ? (
        <ResourceState loading={recording.isLoading} error={recording.error} empty retry={() => void recording.mutate()} />
      ) : (
        <>
          <Card>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="actions m-0">
                <Button disabled={finished} onClick={() => { setError(""); setPlaying(!running); }}>
                  {running ? "Pause" : next ? "Resume" : "Start stream"}
                </Button>
                <Button variant="secondary" disabled={!next} onClick={() => restart(upload)}>Reset</Button>
              </div>
              <div className="flex flex-wrap items-end gap-3">
                <label>
                  Scores from
                  <select value={source} disabled={Boolean(upload) || (next > 0 && !error)} onChange={(event) => { setChoice(event.target.value as "live" | "recorded"); setError(""); }}>
                    <option value="live" disabled={!activeRun}>{activeRun ? `Live model · ${activeRun.run_id}` : "Live model (offline)"}</option>
                    <option value="recorded">Recorded model run</option>
                  </select>
                </label>
                <label>
                  Speed
                  <select value={speed} onChange={(event) => setSpeed(event.target.value as keyof typeof speeds)}>
                    {Object.keys(speeds).map((name) => <option key={name}>{name}</option>)}
                  </select>
                </label>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-end gap-3">
              <label>
                Stream your own CSV
                <input
                  type="file"
                  accept=".csv,text/csv"
                  disabled={!activeRun || running}
                  className="mt-1 text-xs text-muted file:mr-3 file:border file:border-rule-strong file:bg-elevated file:px-3 file:py-1.5 file:font-mono file:text-xs file:text-ink"
                  ref={picker}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void openCsv(file);
                  }}
                />
              </label>
              {upload && <Button variant="secondary" disabled={running} onClick={() => { restart(); if (picker.current) picker.current.value = ""; }}>Use demo transactions</Button>}
            </div>
            <p className="text-sm mt-2 mb-0" role="status">
              {upload
                ? `Streaming ${upload.shortened ? "the first " : ""}${count.format(upload.entries.length)} ${upload.entries.length === 1 ? "transaction" : "transactions"} from ${upload.name}.`
                : activeRun
                  ? `Using ${entries.length} demo transactions. Your CSV needs columns V1 through V28 and Amount. Files over ${maxBatchRows} rows stream the first ${maxBatchRows}.`
                  : `Using ${entries.length} demo transactions. Streaming your own CSV needs the scoring API, which is offline.`}
            </p>
            <div role="progressbar" aria-label="Stream progress" aria-valuemin={0} aria-valuemax={entries.length} aria-valuenow={next} className="mt-4 h-1.5 w-full bg-rule">
              <div className="h-full bg-[var(--nc-model-classical)] transition-[width]" style={{ width: `${(next / entries.length) * 100}%` }} />
            </div>
            <p className="muted text-xs mt-2 mb-0">
              {source === "recorded"
                ? "Replaying scores saved from the seed-42 hybrid model. No API calls are made."
                : "Each transaction is scored by the active model now."}{" "}
              {upload ? "Flags are for an analyst to check. They are not confirmed fraud." : "All transactions are synthetic, so flags are not confirmed fraud."}
            </p>
            {error && <p role="alert" className="text-sm font-medium text-danger mt-3 mb-0">{error}</p>}
          </Card>
          <KpiStrip
            items={[
              { label: "Processed", value: `${count.format(next)} / ${entries.length}`, hint: finished ? "Stream complete" : running ? "Streaming" : "Paused" },
              { label: "Cleared", value: count.format(next - flagged), hint: "No analyst action" },
              { label: "QSVM second opinions", value: count.format(rescored), accent: true, hint: "Inside the routing band" },
              { label: "Flagged", value: count.format(flagged), hint: <Link href="/cases" className="text-accent">Open the case queue</Link> },
            ]}
          />
          {latest && <Journey row={latest} unit={unit} />}
          <BatchVerdicts
            complete={!running}
            saved={upload ? undefined : savedVerdicts.data}
            items={rows.map(({ number, amount, transaction, result }) => ({
              ref: `${unit} ${number}`, amount, transaction, result,
            }))}
          />
          {next > 0 && (
            <Card>
              <CardTitle className="mb-3">Latest transactions</CardTitle>
              <TableScroll label="Latest streamed transactions">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {[upload ? "CSV line" : "No.", "Amount", "XGBoost", "QSVM", "Final score", "Decision"].map((head) => <TableHead key={head}>{head}</TableHead>)}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.slice(-12).reverse().map(({ number, amount, result }) => (
                      <TableRow key={number}>
                        <TableCell className="font-mono">{number}</TableCell>
                        <TableCell className="font-mono">{amount.toFixed(2)}</TableCell>
                        <TableCell className="font-mono">{percent.format(result.classical.score)}</TableCell>
                        <TableCell className="font-mono">{result.quantum ? percent.format(result.quantum.score) : result.fallback_reason ? "Fallback" : "Skipped"}</TableCell>
                        <TableCell className="font-mono">{percent.format(result.final_score)}</TableCell>
                        <TableCell><Decision result={result} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableScroll>
            </Card>
          )}
        </>
      )}
    </>
  );
}

function Decision({ result }: { result: ScoreResponse }) {
  const review = result.decision === "review";
  return <Badge tone={review ? "danger" : "ok"}>{review ? "Flagged" : "Cleared"}</Badge>;
}

function Journey({ row: { number, amount, result }, unit }: { row: Row; unit: string }) {
  const changed = result.classical_decision && result.classical_decision !== result.decision;
  const steps = [
    { name: "Arrives", value: `Amount ${amount.toFixed(2)}`, on: true },
    { name: "XGBoost", value: percent.format(result.classical.score), on: true },
    { name: "QSVM", value: result.quantum ? percent.format(result.quantum.score) : result.fallback_reason ? "Fallback to XGBoost" : "Skipped", on: Boolean(result.quantum) },
    { name: "Final score", value: percent.format(result.final_score), on: true },
  ];
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>{unit === "Line" ? "CSV line" : unit} {number}</CardTitle>
          <CardDescription className="mt-1">
            {changed ? "The QSVM second opinion changed XGBoost's recommendation." : result.quantum ? "The QSVM second opinion kept XGBoost's recommendation." : "XGBoost made this decision."}
          </CardDescription>
        </div>
        <Decision result={result} />
      </CardHeader>
      <ol className="m-0 grid list-none grid-cols-2 gap-px border border-rule bg-rule p-0 sm:grid-cols-4 rounded-sm overflow-hidden">
        {steps.map((step) => (
          <li key={step.name} className={step.on ? "bg-wash p-3" : "bg-surface p-3 text-muted"}>
            <span className="nc-eyebrow block">{step.name}</span>
            <strong className="mt-1 block font-mono text-sm font-medium">{step.value}</strong>
          </li>
        ))}
      </ol>
    </Card>
  );
}
