import type { ComponentProps } from "react";
import { cn } from "./utils";

export type BadgeTone = "default" | "accent" | "stub" | "live" | "ok" | "warn" | "danger" | "info";

const toneClasses: Record<BadgeTone, string> = {
  default: "text-subtle border-rule-strong",
  accent: "text-ink border-ink/40",
  stub: "text-muted border-dashed border-muted",
  live: "text-ink border-ink/40",
  ok: "text-ink border-ink/40",
  warn: "text-muted border-dashed border-ink/60",
  danger: "bg-ink text-canvas border-ink",
  info: "text-subtle border-rule-strong",
};

export function Badge({
  tone = "default",
  className,
  ...props
}: ComponentProps<"span"> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] tracking-[0.04em] uppercase whitespace-nowrap",
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  );
}

export type ModelFamily = "classical" | "quantum" | "hqnn" | "cascade";

const familyConfig: Record<ModelFamily, { label: string; symbol: string; colorVar: string }> = {
  classical: { label: "Classical", symbol: "●", colorVar: "var(--nc-model-classical)" },
  quantum: { label: "Quantum", symbol: "◆", colorVar: "var(--nc-model-quantum)" },
  hqnn: { label: "Hybrid NN", symbol: "▲", colorVar: "var(--nc-model-hqnn)" },
  cascade: { label: "Cascade", symbol: "■", colorVar: "var(--nc-model-cascade)" },
};

export function ModelBadge({
  family,
  label,
  className,
}: {
  family: ModelFamily;
  label?: string;
  className?: string;
}) {
  const cfg = familyConfig[family];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-rule-strong px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-[0.04em] text-ink whitespace-nowrap",
        className,
      )}
    >
      <span aria-hidden="true" style={{ color: cfg.colorVar }} className="text-[11px] leading-none">
        {cfg.symbol}
      </span>
      <span>{label ?? cfg.label}</span>
    </span>
  );
}
