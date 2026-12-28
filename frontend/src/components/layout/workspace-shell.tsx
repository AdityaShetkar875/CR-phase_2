"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  EvidenceSourceControls,
  EvidenceSourceProvider,
  useEvidenceSource,
} from "@/components/common/evidence-source";
import { CommandPalette } from "@/components/layout/command-palette";
import { DashboardTopbar, dashboardSections, MobileNavDrawer, Rail } from "@/components/layout/navigation";
import { IeeeBenchmark } from "@/components/run/ieee-benchmark";

function WorkspaceChrome({ children }: { children: ReactNode }) {
  const { dataset, mode, runId, activeRun } = useEvidenceSource();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const path = usePathname();
  const scoring = path === "/scoring";
  const desk = dashboardSections.some((item) => item.href === path && item.group === "Analyst desk");
  // The compliance page reads live deployment facts, so the demo/benchmark switch does not apply.
  const compliance = path === "/compliance";
  const benchmarkPage = !scoring && !desk && !compliance && path !== "/roadmap" && path !== "/standards";
  const requestedRun = scoring || desk ? "active" : runId;
  const resolvedRunLabel = requestedRun === "active" ? activeRun?.run_id ?? "active" : requestedRun;

  const online = Boolean(activeRun);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearching((value) => !value);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="relative min-h-screen bg-canvas text-ink">
      <a className="skip" href="#workspace-content">
        Skip to content
      </a>
      <div aria-hidden="true" className="nc-grid-backdrop pointer-events-none absolute inset-x-0 top-0 h-[420px] lg:left-[76px]" />
      <Rail online={online} />
      <MobileNavDrawer open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <CommandPalette open={searching} onClose={() => setSearching(false)} />

      <div className="relative lg:pl-[76px]">
        <DashboardTopbar
          mode={!desk && mode === "stub" ? "stub" : online ? "live" : "offline"}
          runId={resolvedRunLabel}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onSearch={() => setSearching(true)}
        />
        <main
          id="workspace-content"
          tabIndex={-1}
          className="mx-auto w-full min-w-0 max-w-[1280px] px-4 pb-16 pt-6 outline-none sm:px-8 lg:pt-8"
        >
          {!desk && !compliance && <EvidenceSourceControls scoring={scoring || !benchmarkPage} />}
          <div key={path} className="nc-enter space-y-7">
            {benchmarkPage && dataset === "ieee" ? <IeeeBenchmark /> : children}
          </div>
          <footer className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t border-rule-strong pt-5 text-[13px] text-subtle">
            <span>Needlecast v{process.env.NEXT_PUBLIC_APP_VERSION}</span>
            <span>Research prototype on a quantum simulator. Not a payment-decision system.</span>
          </footer>
        </main>
      </div>
    </div>
  );
}

export function WorkspaceShell({ children }: { children: ReactNode }) {
  return (
    <EvidenceSourceProvider>
      <WorkspaceChrome>{children}</WorkspaceChrome>
    </EvidenceSourceProvider>
  );
}
