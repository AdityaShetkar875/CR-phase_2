import Link from "next/link";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { WorkspaceIcon, type WorkspaceIconName } from "@/components/ui/icons";
import { cn } from "@/components/ui/utils";
import { count, percent } from "@/lib/format";

export interface KpiItem {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  accent?: boolean;
}

export function KpiStrip({
  items,
  columns = 4,
  className,
}: {
  items: KpiItem[];
  columns?: 2 | 3 | 4;
  className?: string;
}) {
  const colsClass =
    columns === 2
      ? "sm:grid-cols-2"
      : columns === 3
        ? "sm:grid-cols-3"
        : "sm:grid-cols-2 lg:grid-cols-4";

  return (
    <Card className={className}>
      <dl className={cn("m-0 grid grid-cols-2 gap-x-5 gap-y-7 sm:gap-x-8", colsClass)}>
        {items.map((item) => (
          <div key={item.label} className="min-w-0 border-t border-rule-strong pt-5">
            <dt className="text-[14px] font-medium text-ink">{item.label}</dt>
            <dd className="nc-display m-0 mt-3 text-[clamp(1.9rem,2.6vw,2.6rem)] tabular-nums text-ink [overflow-wrap:anywhere]">{item.value}</dd>
            {item.hint && <dd className="m-0 mt-2 text-[13px] leading-snug text-subtle">{item.hint}</dd>}
          </div>
        ))}
      </dl>
    </Card>
  );
}

const quickActions: { href: string; icon: WorkspaceIconName; title: string; body: string }[] = [
  { href: "/scoring", icon: "scoring", title: "Score a payment", body: "One transaction or a whole CSV, with a reason for each." },
  { href: "/stream", icon: "stream", title: "Watch the stream", body: "50 synthetic payments, decided one at a time." },
  { href: "/cases", icon: "cases", title: "Review cases", body: "Flagged payments, highest risk first." },
  { href: "/budget", icon: "budget", title: "Set a review budget", body: "See how many frauds a team of any size would catch." },
  { href: "/comparison", icon: "comparison", title: "Compare models", body: "XGBoost alone and the hybrid on the same test data." },
  { href: "/monitoring", icon: "monitoring", title: "Check for drift", body: "Alert volume, speed, fallbacks and changing patterns." },
];

export function QuickActions() {
  return (
    <nav aria-label="Quick actions" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {quickActions.map((action) => (
        <Link key={action.href} href={action.href} className="nc-fill-card block p-6">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-rule-strong">
            <WorkspaceIcon name={action.icon} className="h-[18px] w-[18px]" />
          </span>
          <span className="nc-display mt-8 block text-[1.45rem]">{action.title}</span>
          <span className="mt-1.5 block text-[14px] text-subtle">{action.body}</span>
        </Link>
      ))}
    </nav>
  );
}

export interface PipelineStep {
  title: string;
  summary: string;
  metricLabel: string;
  metricValue: string;
  href: string;
}

/** The five stages of a decision, joined by one line. Each links to its evidence. */
export function PipelineFlow({ steps }: { steps: PipelineStep[] }) {
  return (
    <section aria-labelledby="pipeline-title" className="rounded-[22px] bg-panel p-6 text-on-panel sm:p-8">
      <h2 id="pipeline-title" className="nc-display m-0 text-[1.7rem]">How a payment becomes a decision</h2>
      <ol className="m-0 mt-8 grid list-none grid-cols-1 gap-8 p-0 md:grid-cols-5 md:gap-6">
        {steps.map((step, index) => (
          <li key={step.title} className="relative">
            {index < steps.length - 1 && (
              <span aria-hidden="true" className="absolute left-5 top-10 h-[calc(100%-0.5rem)] w-px bg-[#47525c] md:left-10 md:top-5 md:h-px md:w-[calc(100%-1rem)]" />
            )}
            <Link href={step.href} className="group relative flex gap-5 text-on-panel no-underline md:block">
              <span className="nc-display relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#5a6b7b] bg-panel-2 text-[1.15rem] transition-colors duration-300 group-hover:bg-[#f3f5f7] group-hover:text-[#0a1016]">
                {index + 1}
              </span>
              <span className="block md:mt-5">
                <span className="nc-display block text-[1.25rem] underline-offset-4 group-hover:underline">{step.title}</span>
                <span className="mt-2 block text-[13px] leading-relaxed text-stone">{step.summary}</span>
                <span className="mt-4 block text-[13px] text-stone">
                  {step.metricLabel} <strong className="font-mono font-medium text-on-panel">{step.metricValue}</strong>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

export interface TimelineSplit {
  window: string;
  rows: number;
  fraud: number;
  span?: string;
}

export function SplitTimeline({ splits }: { splits: TimelineSplit[] }) {
  const total = Math.max(
    1,
    splits.reduce((acc, item) => acc + item.rows, 0),
  );
  const colors = [
    "bg-[#1b64be] text-[#ffffff] border-[#1b64be]",
    "bg-[#00b894] text-[#0a1016] border-[#00b894]",
    "bg-[#f47230] text-[#0a1016] border-[#f47230]",
  ];
  const dots = ["bg-[#1b64be]", "bg-[#00b894]", "bg-[#f47230]"];

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h2 className="mt-1 nc-display text-[1.35rem] text-ink">
            Time-ordered train, validation, and held-out windows
          </h2>
        </div>
        <span className="font-mono text-xs text-muted tabular-nums">
          Total: {count.format(total)} rows
        </span>
      </div>

      <div
        role="img"
        aria-label={`Chronological split proportions across ${splits.map((s) => `${s.window} ${percent.format(s.rows / total)}`).join(", ")}`}
        className="flex h-11 w-full gap-1 border border-rule bg-elevated p-1 rounded-xs"
      >
        {splits.map((split, index) => {
          const share = (split.rows / total) * 100;
          return (
            <div
              key={split.window}
              style={{ width: `${Math.max(8, share)}%` }}
              title={`${split.window}: ${count.format(split.rows)} rows (${percent.format(split.rows / total)}), ${count.format(split.fraud)} fraud`}
              className={cn(
                "flex items-center justify-between border px-2 font-mono text-[11.5px] overflow-hidden whitespace-nowrap",
                colors[index % colors.length],
              )}
            >
              <span className="font-medium truncate">{split.window}</span>
              <span className="hidden sm:inline tabular-nums">
                {percent.format(split.rows / total)}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-3 grid grid-cols-1 gap-px border border-rule bg-rule sm:grid-cols-3 rounded-sm overflow-hidden">
        {splits.map((split, index) => (
          <div key={split.window} className="bg-surface px-3.5 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className={cn("h-2.5 w-2.5 shrink-0 rounded-full", dots[index % dots.length])} aria-hidden="true" />
              <div className="min-w-0">
                <div className="font-mono text-xs font-medium text-ink">{split.window}</div>
                {split.span && (
                  <div className="font-mono text-[11.5px] text-muted truncate">{split.span}</div>
                )}
              </div>
            </div>
            <div className="text-right font-mono text-xs tabular-nums shrink-0">
              <div className="text-ink">{count.format(split.rows)}</div>
              <div className="text-[11.5px] text-muted">{count.format(split.fraud)} fraud</div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function ConfusionGrid({
  title,
  tp,
  fp,
  fn,
  tn,
}: {
  title: string;
  tp: number;
  fp: number;
  fn: number;
  tn: number;
}) {
  const alerts = tp + fp;
  const totalFraud = tp + fn;
  const alertPrecision = alerts > 0 ? tp / alerts : 0;
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="mt-1 nc-display text-[1.35rem] text-ink">{title}</h3>
        </div>
        <span className="font-mono text-xs text-muted tabular-nums">
          {count.format(alerts)} alerts ({percent.format(alertPrecision)} precision)
        </span>
      </div>
      <div className="grid grid-cols-2 gap-px border border-rule bg-rule rounded-sm overflow-hidden">
        <div className="bg-surface p-3.5">
          <div className="font-sans text-[11px] uppercase tracking-[0.06em] text-subtle">
            Caught fraud · TP
          </div>
          <div className="mt-1 nc-display text-[2rem] text-ink tabular-nums">
            {count.format(tp)}
          </div>
          <div className="mt-0.5 text-[11.5px] text-muted">
            of {count.format(totalFraud)} actual frauds flagged
          </div>
        </div>
        <div className="bg-surface p-3.5">
          <div className="font-sans text-[11px] uppercase tracking-[0.06em] text-subtle">
            False alarms · FP
          </div>
          <div className="mt-1 nc-display text-[2rem] text-ink tabular-nums">
            {count.format(fp)}
          </div>
          <div className="mt-0.5 text-[11.5px] text-muted">
            legitimate payments sent to review
          </div>
        </div>
        <div className="bg-surface p-3.5">
          <div className="font-sans text-[11px] uppercase tracking-[0.06em] text-subtle">
            Missed fraud · FN
          </div>
          <div className="mt-1 nc-display text-[2rem] text-ink tabular-nums">
            {count.format(fn)}
          </div>
          <div className="mt-0.5 text-[11.5px] text-muted">
            fraudulent charges cleared at threshold
          </div>
        </div>
        <div className="bg-surface p-3.5">
          <div className="font-sans text-[11px] uppercase tracking-[0.06em] text-subtle">
            Correct clears · TN
          </div>
          <div className="mt-1 nc-display text-[2rem] text-ink tabular-nums">
            {count.format(tn)}
          </div>
          <div className="mt-0.5 text-[11.5px] text-muted">
            legitimate charges cleared without friction
          </div>
        </div>
      </div>
    </Card>
  );
}

export function MeterBar({
  label,
  valueLabel,
  fraction,
  tone = "accent",
}: {
  label: ReactNode;
  valueLabel: ReactNode;
  fraction: number;
  tone?: "accent" | "ok" | "warn" | "danger";
}) {
  const clamped = Math.max(0, Math.min(1, fraction));
  const fillClass =
    tone === "ok"
      ? "bg-[var(--nc-model-classical)]"
      : tone === "warn"
        ? "bg-[var(--nc-model-cascade)]"
        : tone === "danger"
          ? "bg-[var(--nc-risk)]"
          : "bg-[var(--nc-model-quantum)]";
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-mono text-ink truncate">{label}</span>
        <span className="font-mono text-muted tabular-nums shrink-0">{valueLabel}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-sand">
        <div
          style={{ width: `${(clamped * 100).toFixed(1)}%` }}
          className={cn("h-full rounded-full", fillClass)}
        />
      </div>
    </div>
  );
}
