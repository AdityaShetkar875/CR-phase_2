import reference from "@/content/drift-reference-ulb.json";
import type { ScoringEvent } from "./activity";
import type { ScoreResponse } from "./api";

type Input = { edges: number[]; reference: number[]; examples: number[][] };

const inputs = Object.entries(reference.inputs as Record<string, Input>);
const scoreName = "XGBoost score";
/**
 * PSI on n rows is about chi-square / n when nothing has changed. This is the 9-degree critical
 * value at 0.01 / 30, so a check of all 30 inputs rarely warns by chance.
 */
const chanceLimit = 30.7;

export const driftReference = reference;
export const minDriftRows = 30;

/**
 * The reference decile of each input as one digit each. Activity keeps these digits, not the inputs.
 * Returns undefined when another model scored the transaction, because the reference would not apply.
 */
export function driftBins(transaction: Record<string, number>, result: ScoreResponse) {
  if (result.classical?.model_id !== reference.classical_model_id) return undefined;
  const bins = inputs.map(([name, { edges }]) => {
    const value = name === scoreName ? result.classical?.score : transaction[name];
    return typeof value === "number" && Number.isFinite(value) ? edges.filter((edge) => edge <= value).length : NaN;
  });
  return bins.some(Number.isNaN) ? undefined : bins.join("");
}

/** Population stability index with a half count per bin, as in the offline robustness test. */
export function stabilityIndex(expected: number[], current: number[]) {
  const share = (counts: number[]) => {
    const total = counts.reduce((sum, n) => sum + n + 0.5, 0);
    return counts.map((n) => (n + 0.5) / total);
  };
  const p = share(expected);
  const q = share(current);
  return p.reduce((sum, value, i) => sum + (q[i] - value) * Math.log(q[i] / value), 0);
}

function report(rows: number, countsFor: (index: number, input: Input) => number[]) {
  const limit = Math.max(reference.psi_alert, chanceLimit / rows);
  const scores = inputs
    .map(([name, input], index) => ({ name, psi: stabilityIndex(input.reference, countsFor(index, input)) }))
    .map((item) => ({ ...item, drifted: item.psi >= limit }))
    .sort((a, b) => b.psi - a.psi);
  return { rows, limit, scores, drifted: scores.filter((item) => item.drifted) };
}

/** Compare scored activity with the reference. A transaction scored again counts once. */
export function activityDrift(events: ScoringEvent[]) {
  const rows = [...new Set(events.flatMap(({ bins }) => (bins?.length === inputs.length ? [bins] : [])))];
  return {
    ...report(Math.max(rows.length, 1), (index, input) => {
      const counts = input.reference.map(() => 0);
      for (const bins of rows) counts[Number(bins[index])] += 1;
      return counts;
    }),
    rows: rows.length,
  };
}

/** A saved comparison from the held-out ULB test. */
export const exampleDrift = (example: number) =>
  report(reference.examples[example].rows, (_, input) => input.examples[example]);
