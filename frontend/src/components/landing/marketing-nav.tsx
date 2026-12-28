"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { DotWord } from "@/components/landing/dot-word";
import { CtaLink } from "@/components/landing/fx";
import { AccountControl } from "@/components/auth/account";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { cn } from "@/components/ui/utils";

const links = [
  ["Platform", "/#features"],
  ["How it works", "/#workflow"],
  ["Assistant", "/#assistant"],
  ["Results", "/#results"],
  ["Dashboard", "/overview"],
] as const;

export function MarketingNav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (y < 140 || y < last - 2) setHidden(false);
      else if (y > 220 && y > last + 7) setHidden(true);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const background = [document.getElementById("landing-content"), document.getElementById("site-footer")];
    background.forEach((element) => { if (element) element.inert = true; });
    document.body.style.overflow = "hidden";
    menu.current?.querySelector("a")?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      background.forEach((element) => { if (element) element.inert = false; });
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <header
        onFocus={() => setHidden(false)}
        className={cn("fixed inset-x-0 top-0 z-[70] transition-transform duration-500 ease-snap motion-reduce:transition-none", hidden && !open && "-translate-y-full")}
      >
        <div aria-hidden="true" className={cn("absolute inset-0 border-b border-rule bg-canvas/95 backdrop-blur-md transition-opacity duration-500", scrolled && !open ? "opacity-100" : "opacity-0")} />
        <div className="nc-container relative flex items-center justify-between py-4 lg:py-6">
          <Link href="/#top" onClick={() => setOpen(false)} aria-label="Needlecast home" className="text-ink">
            <DotWord className="h-[18px] sm:h-[22px]" />
          </Link>
          <button
            ref={toggle}
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="group order-3 ml-2 flex h-11 w-11 items-center justify-center sm:absolute sm:left-1/2 sm:top-1/2 sm:ml-0 sm:-translate-x-1/2 sm:-translate-y-1/2"
          >
            <span aria-hidden="true" className="grid grid-cols-3 gap-[3px]">
              {Array.from({ length: 6 }, (_, index) => (
                <span
                  key={index}
                  style={{ transitionDelay: `${index * 30}ms` }}
                  className={cn("h-[6px] w-[6px] rounded-full bg-subtle transition-[scale,background-color] duration-500 ease-snap group-hover:bg-ink", open && (index % 2 ? "scale-0" : "scale-110 bg-ink"))}
                />
              ))}
            </span>
          </button>
          <div className="ml-auto flex items-center gap-3 sm:ml-0">
            <AccountControl />
            <ThemeToggle />
            <CtaLink href="/overview" className="max-sm:hidden">Open dashboard</CtaLink>
          </div>
        </div>
      </header>

      <div ref={menu} id="site-menu" data-open={open} inert={!open} className="nc-menu fixed inset-0 z-[60] overflow-y-auto bg-canvas">
        <div className="nc-container flex min-h-full flex-col justify-between gap-10 py-28">
          <nav aria-label="Site" className="my-auto flex flex-col gap-3 lg:gap-5">
            {links.map(([label, href], index) => (
              <div key={label} className="overflow-hidden pb-2">
                <Link
                  data-item
                  href={href}
                  onClick={() => setOpen(false)}
                  style={{ "--i": index } as React.CSSProperties}
                  className="nc-display inline-flex items-baseline gap-4 text-[clamp(2.5rem,5.5vw,5.5rem)] !leading-none text-ink no-underline transition-colors hover:text-subtle"
                >
                  <span aria-hidden="true" className="font-sans text-sm text-subtle">{index + 1}</span>
                  {label}
                </Link>
              </div>
            ))}
          </nav>
          <p className="m-0 border-t border-rule-strong pt-6 text-sm text-subtle">Fraud detection research prototype. No sign-in needed.</p>
        </div>
      </div>
    </>
  );
}
