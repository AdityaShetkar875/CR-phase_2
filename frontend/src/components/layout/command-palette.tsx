"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { dashboardSections } from "@/components/layout/navigation";
import { WorkspaceIcon, type WorkspaceIconName } from "@/components/ui/icons";
import { cn } from "@/components/ui/utils";

type Entry = { label: string; href: string; icon: WorkspaceIconName; hint: string };

const entries: Entry[] = [
  ...dashboardSections,
  { label: "Landing page", href: "/", icon: "home", hint: "What Needlecast does" },
];

/** Jump to any page by typing part of its name. Opens with ⌘K or Ctrl K. */
export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const needle = query.trim().toLowerCase();
  const rows = entries.filter((entry) => `${entry.label} ${entry.hint}`.toLowerCase().includes(needle));

  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal();
    if (!open && dialog.current?.open) dialog.current.close();
  }, [open]);

  function close() {
    setQuery("");
    setCursor(0);
    onClose();
  }

  function go(entry: Entry | undefined) {
    if (!entry) return;
    close();
    router.push(entry.href);
  }

  function move(next: number) {
    setCursor(next);
    document.getElementById(`command-${next}`)?.scrollIntoView({ block: "nearest" });
  }

  return (
    <dialog
      ref={dialog}
      aria-label="Search pages"
      onCancel={(event) => { event.preventDefault(); close(); }}
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}
      className="mx-auto mt-[14vh] w-[calc(100%-2rem)] max-w-[620px] overflow-hidden rounded-2xl border border-rule bg-surface p-0 text-ink shadow-[var(--nc-shadow-lg)] backdrop:bg-[#0a1016]/40 backdrop:backdrop-blur-[3px]"
    >
      <div className="flex items-center gap-3 border-b border-rule px-5">
        <WorkspaceIcon name="search" className="h-[18px] w-[18px] shrink-0 text-subtle" />
        <input
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls="command-list"
          aria-activedescendant={rows.length ? `command-${cursor}` : undefined}
          aria-label="Search pages"
          placeholder="Search pages…"
          value={query}
          onChange={(event) => { setQuery(event.target.value); setCursor(0); }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") { event.preventDefault(); move(Math.min(rows.length - 1, cursor + 1)); }
            else if (event.key === "ArrowUp") { event.preventDefault(); move(Math.max(0, cursor - 1)); }
            else if (event.key === "Enter") { event.preventDefault(); go(rows[cursor]); }
          }}
          className="h-14 flex-1 !border-0 !bg-transparent !px-0 !text-[16px] !shadow-none"
        />
        <kbd className="rounded-md border border-rule-strong px-1.5 py-0.5 font-mono text-[11px] text-subtle">esc</kbd>
      </div>
      <ul id="command-list" role="listbox" aria-label="Pages" className="m-0 max-h-[52vh] list-none overflow-y-auto p-2">
        {rows.map((entry, index) => (
          <li
            key={entry.href}
            id={`command-${index}`}
            role="option"
            aria-selected={index === cursor}
            onMouseMove={() => setCursor(index)}
            onClick={() => go(entry)}
            className={cn("flex cursor-pointer items-center gap-3.5 rounded-xl px-3 py-2.5 text-[15px]", index === cursor && "bg-ink text-canvas")}
          >
            <WorkspaceIcon name={entry.icon} className="h-[17px] w-[17px] shrink-0" />
            <span className="flex-1 truncate">{entry.label}</span>
            <span className={cn("hidden truncate text-[13px] sm:inline", index === cursor ? "text-canvas/75" : "text-subtle")}>{entry.hint}</span>
          </li>
        ))}
      </ul>
      {!rows.length && <p role="status" className="m-0 px-5 pb-8 pt-4 text-center text-[14px] text-subtle">No page matches “{query}”.</p>}
    </dialog>
  );
}
