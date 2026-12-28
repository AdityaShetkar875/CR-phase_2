"use client";

import { NeedlecastMark } from "@/components/brand/mark";
import { Badge } from "@/components/ui/badge";
import { ContactlessIcon, PaymentChip } from "@/components/brand/payment-chip";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/utils";
import {
  ROUTE_LABELS,
  scoreText,
  type DecisionCode,
  type RouteCode,
} from "@/content/landing-scenarios";
import { amount as amountFormat, percent } from "@/lib/format";

export interface TransactionCardProps {
  title: string;
  /** Which payment or request this is. */
  reference: string;
  note?: string;
  amount?: number;
  detail?: string;
  /** Where the scores come from. */
  source: string;
  classicalScore: number;
  bandStatus: string;
  quantumScore: number | null;
  quantumStatus: string;
  decision: DecisionCode;
  route: RouteCode;
  fallbackReason?: string | null;
  tone?: "clear" | "borderline" | "high" | "fallback" | "boundary";
  onRunLive?: () => void;
  liveBusy?: boolean;
  liveError?: string | null;
  compact?: boolean;
  className?: string;
}

const surfaceGradients: Record<NonNullable<TransactionCardProps["tone"]>, string> = {
  clear: "bg-[linear-gradient(135deg,#3420a0_0%,#4a30bd_50%,#6540cf_100%)]",
  borderline: "bg-[linear-gradient(135deg,#3f22b8_0%,#7435d6_52%,#ab38bd_100%)]",
  high: "bg-[linear-gradient(135deg,#43157f_0%,#7a2199_52%,#a82a86_100%)]",
  fallback: "bg-[linear-gradient(135deg,#352a66_0%,#4d3f86_54%,#66569f_100%)]",
  boundary: "bg-[linear-gradient(135deg,#2a2aa6_0%,#4a38c9_54%,#7a3fd0_100%)]",
};

export function TransactionCard({
  title,
  reference,
  note,
  amount,
  detail,
  source,
  classicalScore,
  bandStatus,
  quantumScore,
  quantumStatus,
  decision,
  route,
  fallbackReason,
  tone = "borderline",
  onRunLive,
  liveBusy = false,
  liveError,
  compact = false,
  className,
}: TransactionCardProps) {
  const decisionTone = decision === "review" ? "danger" : "ok";
  const routeTone =
    route === "quantum_rescored" ? "accent" : route === "classical_fallback" ? "warn" : "info";

  return (
    <article
      className={cn(
        "overflow-hidden rounded-[var(--nc-radius-card)] text-[#ffffff] shadow-[var(--nc-shadow-lg)] select-none",
        surfaceGradients[tone],
        className,
      )}
    >
      {/* Payment card face (~3.37 : 2.125 proportion) */}
      <div
        className={cn(
          "relative flex flex-col justify-between p-4 sm:p-5",
          compact ? "min-h-[170px]" : "aspect-[3.37/2.125]",
        )}
      >
        <svg viewBox="0 0 400 250" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
          <path d="M0 150C90 105 160 120 230 175S340 235 400 215V250H0Z" fill="#24106f" fillOpacity="0.32" />
          <path d="M0 178C95 128 165 145 235 195S340 245 400 232" stroke="#e3c8ff" strokeOpacity="0.4" strokeWidth="1.5" />
        </svg>

        {/* Top row: chip + contactless | Needlecast mark */}
        <div className="relative flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <PaymentChip className="w-6" />
            <ContactlessIcon className="h-5 w-5" />
            <span className="font-sans text-[13px] font-medium text-white">
              {title}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <NeedlecastMark className="h-7 w-7" />
          </div>
        </div>

        {/* Middle: reference + amount */}
        <div className="relative my-2 flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="font-mono text-[14px] sm:text-[15px] tracking-[0.04em] text-white/95 tabular-nums">
              {reference}
            </div>
            {note && <div className="mt-1 font-sans text-[12.5px] text-white/90">{note}</div>}
          </div>
          {amount !== undefined && (
            <div className="text-right">
              <div className="font-mono text-lg sm:text-xl font-semibold tracking-tight text-white tabular-nums">
                {amountFormat.format(amount)}
              </div>
              <div className="text-[11px] text-white/85">Amount</div>
            </div>
          )}
        </div>

        {/* Bottom face line: score detail + source */}
        <div className="relative flex flex-wrap items-center justify-between gap-2 border-t border-white/12 pt-2 font-mono text-[11px] text-white/85">
          <span>{detail}</span>
          <span>{source}</span>
        </div>
      </div>

      {/* Compact route & scoring strip */}
      <div className="bg-[#0a1016] px-4 py-3 text-xs text-[#ffffff]">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/10">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone={routeTone} className="!border-white/35 !text-white text-[11px]">
              <span>{ROUTE_LABELS[route]}</span>
              <span className="text-white/85">· {route}</span>
            </Badge>
          </div>
          <Badge tone={decisionTone} className={cn("text-[11px]", decision === "review" ? "!border-white !bg-white !text-[#0a1016]" : "!border-white/35 !text-white")}>
            {decision === "review" ? "Review" : "Clear"}
          </Badge>
        </div>

        <dl className="mt-2.5 grid grid-cols-3 gap-2 font-mono text-[11px] tabular-nums">
          <div>
            <dt className="font-sans text-[12px] text-white/85">Classical</dt>
            <dd className="mt-0.5 font-semibold text-white">{scoreText(classicalScore)}</dd>
          </div>
          <div>
            <dt className="font-sans text-[12px] text-white/85">Band check</dt>
            <dd className="mt-0.5 truncate text-white/85" title={bandStatus}>{bandStatus}</dd>
          </div>
          <div>
            <dt className="font-sans text-[12px] text-white/85">Quantum</dt>
            <dd className="mt-0.5 font-semibold text-[#d6bcff]">
              {quantumScore != null ? percent.format(quantumScore) : quantumStatus}
            </dd>
          </div>
        </dl>

        {fallbackReason && (
          <p className="mt-2 mb-0 font-mono text-[11.5px] text-[#e3e7eb]">
            Fallback: {fallbackReason}, so the classical policy applied
          </p>
        )}

        {onRunLive && (
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5">
            <Button
              variant="light"
              size="sm"
              onClick={onRunLive}
              disabled={liveBusy}
            >
              {liveBusy ? "Scoring live…" : "Run this on the live model"}
            </Button>
            {liveError && <span className="font-mono text-[11px] text-[#ffb4ae]">{liveError}</span>}
          </div>
        )}
      </div>
    </article>
  );
}
