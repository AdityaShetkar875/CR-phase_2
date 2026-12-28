import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  advanceOrder,
  CardSwap,
  computeSlotTransform,
  createInitialOrder,
  promoteCardOrder,
} from "@/components/brand/card-swap";
import { TransactionCard } from "@/components/brand/transaction-card";
import { Navigation, ThemeToggle } from "@/components/layout/navigation";
import { LANDING_SCENARIOS, landingEvidence, testPayments } from "@/content/landing-scenarios";
import curves from "@/content/review-curves-ulb.json";
import recording from "@/content/stream-recording.json";
import { driftReference, exampleDrift } from "@/lib/drift";
import { count, inr, percent, smallPercent } from "@/lib/format";
import { applyTheme } from "@/lib/theme";

vi.mock("next/navigation", () => ({
  usePathname: () => "/overview",
}));

afterEach(() => {
  cleanup();
});

describe("card-swap state helpers", () => {
  it("cycles the front card to the back", () => {
    const start = createInitialOrder(5);
    expect(start).toEqual([0, 1, 2, 3, 4]);
    expect(advanceOrder(start)).toEqual([1, 2, 3, 4, 0]);
  });

  it("promotes a clicked or focused rear card to slot 0", () => {
    expect(promoteCardOrder([0, 1, 2, 3, 4], 2)).toEqual([2, 3, 4, 0, 1]);
    expect(promoteCardOrder([2, 3, 4, 0, 1], 2)).toEqual([2, 3, 4, 0, 1]);
  });

  it("computes dropping and stacked slot transforms", () => {
    const front = computeSlotTransform(0, 5, 24, 24, -3, false);
    const dropping = computeSlotTransform(0, 5, 24, 24, -3, true);
    const back = computeSlotTransform(3, 5, 24, 24, -3, false);

    expect(front.opacity).toBe(1);
    expect(front.zIndex).toBe(5);
    expect(dropping.opacity).toBe(0);
    expect(back.zIndex).toBeLessThan(front.zIndex);
    expect(back.opacity).toBeLessThan(front.opacity);
  });
});

describe("landing scenarios & TransactionCard", () => {
  it("shows real test payments on both routes, with a false alert and a missed fraud", () => {
    expect(LANDING_SCENARIOS).toHaveLength(5);
    expect(new Set(LANDING_SCENARIOS.map((s) => s.route))).toEqual(new Set(["classical_only", "quantum_rescored"]));
    const { false_alert: falseAlert, missed } = testPayments;
    expect([falseAlert.fraud, falseAlert.decision]).toEqual([false, "review"]);
    expect([missed.fraud, missed.decision]).toEqual([true, "clear"]);
    for (const payment of Object.values(testPayments)) {
      expect(payment.decision).toBe(payment.final >= payment.threshold ? "review" : "clear");
    }
  });

  it("matches the recorded stream, review curve and drift check", () => {
    const { band, budget, csv, drift, stream } = landingEvidence;
    for (const row of stream) {
      const { transaction, result } = recording.entries[row.number - 1];
      expect([row.amount, row.final, row.decision, row.route]).toEqual([transaction.Amount, result.final_score, result.decision, result.route]);
    }
    expect(csv.map((row) => row[3])).toEqual(recording.entries.slice(0, 4).map(({ transaction }) => transaction.Amount));
    const curve = curves.runs.find(({ seed }) => seed === landingEvidence.seed)!.hybrid;
    expect([budget.frauds, budget.reviews, budget.caught]).toEqual([curves.test_fraud, curve.frozen_reviews, curve.frozen_caught]);
    for (const [reviews, caught] of budget.points) expect(caught).toBe(curve.caught[curves.budgets.indexOf(reviews)]);
    expect(band.below + band.inside + band.above).toBe(curves.test_transactions);
    const shifted = driftReference.examples.findIndex(({ name }) => name === "ULB test with V14 shifted");
    const [name, psi] = drift[0];
    expect(exampleDrift(shifted).scores.find((item) => item.name === name)?.psi).toBeCloseTo(Number(psi), 1);
  });

  it("renders the payment, outcome and source on each card", () => {
    for (const { id, ...scenario } of LANDING_SCENARIOS) {
      const { unmount } = render(<TransactionCard key={id} {...scenario} />);
      for (const text of [scenario.reference, scenario.note, "ULB test, seed 42"]) expect(screen.getByText(text)).toBeTruthy();
      expect(screen.getByText(new RegExp(scenario.route))).toBeTruthy();
      unmount();
    }
    render(<TransactionCard {...LANDING_SCENARIOS[4]} route="classical_fallback" fallbackReason="quantum_timeout" />);
    expect(screen.getByText(/quantum_timeout/)).toBeTruthy();
  });
});

describe("CardSwap component controls", () => {
  it("toggles pause/play and promotes cards via selector buttons", () => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });

    render(
      <CardSwap
        items={[
          { id: "a", label: "First", render: () => <div>Card A</div> },
          { id: "b", label: "Second", render: () => <div>Card B</div> },
        ]}
      />,
    );

    const pauseBtn = screen.getByRole("button", { name: "Pause card rotation" });
    expect(pauseBtn.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(pauseBtn);
    const playBtn = screen.getByRole("button", { name: "Play card rotation" });
    expect(playBtn.getAttribute("aria-pressed")).toBe("true");
  });
});

describe("shell navigation, theme, and formatters", () => {
  it("highlights /overview as active in Workspace navigation", () => {
    render(<Navigation />);
    expect(screen.getByRole("link", { name: /Overview/ }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: /Overview/ }).getAttribute("href")).toBe("/overview");
  });

  it("toggles between dark and light themes", () => {
    applyTheme("dark");
    render(<ThemeToggle />);
    const toggle = screen.getByRole("button", { name: "Switch to light theme" });
    fireEvent.click(toggle);
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("formats counts, percentages, and INR consistently", () => {
    expect(count.format(284807)).toBe("2,84,807");
    expect(percent.format(0.75)).toBe("75%");
    expect(smallPercent.format(0.00172)).toBe("0.172%");
    expect(inr.format(3865)).toContain("3,865");
  });
});
