import evidence from "@/content/landing-evidence.json";
import results from "@/content/standards-evidence.json";
import { count, percent } from "@/lib/format";

export type RouteCode = "classical_only" | "quantum_rescored" | "classical_fallback";
export type DecisionCode = "clear" | "review";

/** One payment from the held-out ULB test, scored by the seed-42 model. */
export interface TestPayment {
  number: number;
  amount: number;
  fraud: boolean;
  classical: number;
  quantum: number | null;
  final: number;
  threshold: number;
  decision: DecisionCode;
  classical_decision: DecisionCode;
  route: RouteCode;
  reasons: [string, number][];
  verdict: { action: string; next_step: string };
}

export const landingEvidence = evidence;
export const testPayments = evidence.payments as unknown as Record<keyof typeof evidence.payments, TestPayment>;
/** Results for the whole held-out test, from the same seed as the payments above. */
export const testTotals = {
  payments: results.test_transactions,
  frauds: results.test_fraud,
  ...results.runs.find((run) => run.seed === evidence.seed)!,
};
export const testSource = `ULB test, seed ${evidence.seed}`;

export const scoreText = (value: number) => (value < 0.001 ? "under 0.1%" : percent.format(value));
export const paymentName = ({ number }: TestPayment) => `Test payment ${count.format(number)}`;

const { low, high } = evidence.band;
const card = (id: keyof typeof testPayments, title: string, tone: "clear" | "borderline" | "high" | "fallback" | "boundary") => {
  const payment = testPayments[id];
  return {
    id,
    title,
    tone,
    reference: paymentName(payment),
    note: payment.fraud ? "Actual outcome: fraud" : "Actual outcome: genuine",
    amount: payment.amount,
    detail: `Final score ${scoreText(payment.final)}, threshold ${percent.format(payment.threshold)}`,
    source: testSource,
    classicalScore: payment.classical,
    bandStatus: payment.classical < low ? "Below band" : payment.classical > high ? "Above band" : "Inside band",
    quantumScore: payment.quantum,
    quantumStatus: "Skipped",
    decision: payment.decision,
    route: payment.route,
  };
};

/** Real test payments on both routes, including one false alert and one missed fraud. */
export const LANDING_SCENARIOS = [
  card("caught", "Fraud caught after a second opinion", "borderline"),
  card("ordinary", "Genuine payment cleared", "clear"),
  card("certain", "Fraud caught by XGBoost", "high"),
  card("false_alert", "Genuine payment flagged", "boundary"),
  card("missed", "Fraud missed", "fallback"),
];

export const ROUTE_LABELS: Record<RouteCode, string> = {
  classical_only: "Classical only",
  quantum_rescored: "Quantum re-scored",
  classical_fallback: "Classical fallback",
};
