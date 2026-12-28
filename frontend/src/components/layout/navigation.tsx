"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NeedlecastMark } from "@/components/brand/mark";
import { AccountControl } from "@/components/auth/account";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Sheet } from "@/components/ui/dialog";
import { MenuIcon, WorkspaceIcon, type WorkspaceIconName } from "@/components/ui/icons";
import { cn } from "@/components/ui/utils";

export { ThemeToggle };

type Section = { href: string; label: string; icon: WorkspaceIconName; group: string; hint: string };

export const dashboardSections: readonly Section[] = [
  { href: "/overview", label: "Overview", icon: "overview", group: "Pipeline", hint: "System map and metrics" },
  { href: "/data", label: "Datasets", icon: "data", group: "Pipeline", hint: "ULB splits and checksums" },
  { href: "/reduction", label: "Feature reduction", icon: "reduction", group: "Pipeline", hint: "PCA to 8 qubit angles" },
  { href: "/scoring", label: "Scoring", icon: "scoring", group: "Evaluation", hint: "Score one payment or a CSV" },
  { href: "/comparison", label: "Model comparison", icon: "comparison", group: "Evaluation", hint: "XGBoost and hybrid results" },
  { href: "/diagnostics", label: "Diagnostics", icon: "diagnostics", group: "Evaluation", hint: "Circuits, kernel and noise" },
  { href: "/stream", label: "Live stream", icon: "stream", group: "Analyst desk", hint: "Watch transactions arrive" },
  { href: "/cases", label: "Case queue", icon: "cases", group: "Analyst desk", hint: "Review flagged cases" },
  { href: "/budget", label: "Review budget", icon: "budget", group: "Analyst desk", hint: "Frauds caught by workload" },
  { href: "/monitoring", label: "Monitoring", icon: "monitoring", group: "Analyst desk", hint: "Alerts, speed and drift" },
  { href: "/standards", label: "Standards", icon: "standards", group: "Project", hint: "ISO/IEC evidence and gaps" },
  { href: "/compliance", label: "Compliance", icon: "compliance", group: "Project", hint: "Risks, audit log and access" },
  { href: "/roadmap", label: "Roadmap", icon: "roadmap", group: "Project", hint: "Milestones" },
];

const navGroups = ["Pipeline", "Evaluation", "Analyst desk", "Project"] as const;

export function Navigation({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <nav aria-label="Workspace">
      {navGroups.map((group, index) => (
        <div key={group} className={index ? "mt-5" : undefined}>
          <p className="mb-1.5 mt-0 px-3 text-[11px] font-medium uppercase tracking-[0.1em] text-subtle">
            <span className="nc-rail-label block whitespace-nowrap">{group}</span>
          </p>
          <ul className="m-0 list-none space-y-0.5 p-0">
            {dashboardSections.filter((item) => item.group === group).map(({ href, label, icon, hint }) => {
              const active = path === href;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={onNavigate}
                    title={hint}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-10 items-center gap-3.5 rounded-xl px-[14px] text-[14px] no-underline transition-colors duration-300",
                      active ? "bg-ink text-canvas" : "text-muted hover:bg-sand hover:text-ink",
                    )}
                  >
                    <WorkspaceIcon name={icon} className="h-[18px] w-[18px] shrink-0" />
                    <span className="nc-rail-label whitespace-nowrap">{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/" onClick={onClick} aria-label="Needlecast home" className="flex items-center gap-3 whitespace-nowrap text-ink no-underline">
      <NeedlecastMark className="h-8 w-8 shrink-0" />
      <span className="nc-rail-label nc-display text-[1.35rem]">Needlecast</span>
    </Link>
  );
}

export function Rail({ online }: { online: boolean }) {
  const label = online ? "Live model connected" : "Sample data";
  return (
    <aside className="nc-rail-nav fixed inset-y-0 left-0 z-[60] hidden flex-col overflow-hidden border-r border-rule bg-surface/95 backdrop-blur lg:flex">
      <div className="flex h-16 shrink-0 items-center px-[22px]"><Brand /></div>
      <div className="flex-1 overflow-x-hidden overflow-y-auto px-3 pb-4 pt-2 [scrollbar-width:none]"><Navigation /></div>
      <div className="flex h-12 shrink-0 items-center gap-3 border-t border-rule px-[33px]" title={label}>
        <span aria-hidden="true" className={cn("h-2 w-2 shrink-0 rounded-full", online ? "bg-ink" : "border border-ink")} />
        <span className="nc-rail-label whitespace-nowrap font-mono text-[11px] text-subtle">{label}</span>
      </div>
    </aside>
  );
}

export function DashboardTopbar({
  mode,
  runId,
  onOpenMobileMenu,
  onSearch,
}: {
  mode: "stub" | "live" | "offline";
  runId: string;
  onOpenMobileMenu: () => void;
  onSearch: () => void;
}) {
  const path = usePathname();
  const current = dashboardSections.find((item) => item.href === path);

  return (
    <header className="sticky top-0 z-40 bg-canvas/85 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-8">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open workspace navigation"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rule-strong bg-surface text-ink lg:hidden"
        >
          <MenuIcon className="h-4 w-4" />
        </button>
        <p className="m-0 hidden min-w-52 items-center gap-2 text-[13px] text-subtle xl:flex">
          <span>{current?.group ?? "Workspace"}</span>
          <span aria-hidden="true" className="text-stone">/</span>
          <span className="font-medium text-ink">{current?.label ?? "Needlecast"}</span>
        </p>
        <button
          type="button"
          onClick={onSearch}
          className="flex h-10 w-10 shrink-0 items-center justify-center gap-3 rounded-xl border border-rule-strong bg-surface text-left text-[14px] text-subtle transition-colors duration-300 hover:border-ink/40 sm:mx-auto sm:w-full sm:max-w-[420px] sm:shrink sm:justify-start sm:px-4"
        >
          <WorkspaceIcon name="search" className="h-4 w-4 shrink-0" />
          <span className="sr-only sm:not-sr-only sm:!flex-1">Search or jump to…</span>
          <kbd aria-hidden="true" className="hidden rounded-md border border-rule-strong px-1.5 py-0.5 font-mono text-[11px] sm:inline">⌘K</kbd>
        </button>
        <div className="ml-auto flex shrink-0 items-center gap-2 sm:ml-0 sm:gap-3">
          <Badge
            tone={mode === "live" ? "live" : "stub"}
            title={mode === "live" ? `Active run: ${runId}` : mode === "offline" ? "The scoring API is not connected" : "Sample demo mode"}
          >
            {mode === "live" && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-ink" />}
            <span className="max-w-[210px] truncate">
              {mode === "live" ? <>Live<span className="hidden md:inline"> · {runId}</span></> : mode === "offline" ? "API offline" : "Sample demo"}
            </span>
          </Badge>
          <AccountControl />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

export function MobileNavDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Workspace navigation">
      <Navigation onNavigate={onClose} />
      <Link href="/" onClick={onClose} className="mt-5 flex items-center gap-3.5 border-t border-rule px-[14px] pt-5 text-[14px] text-muted no-underline hover:text-ink">
        <WorkspaceIcon name="home" className="h-[18px] w-[18px]" />
        Landing page
      </Link>
    </Sheet>
  );
}
