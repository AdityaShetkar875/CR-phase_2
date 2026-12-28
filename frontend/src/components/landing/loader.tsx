"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { DotWord } from "@/components/landing/dot-word";
import { gsap, prefersReducedMotion } from "@/components/landing/fx";

const seenKey = "needlecast-intro-seen";

function seen() {
  try {
    if (sessionStorage.getItem(seenKey)) return true;
    sessionStorage.setItem(seenKey, "1");
  } catch {
    // Without storage the intro simply plays again.
  }
  return false;
}

/** A counter and a curtain, shown once per browser session. */
export function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const [done, setDone] = useState(false);
  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    if (prefersReducedMotion() || seen()) {
      element.style.display = "none";
      return;
    }
    const counter = { value: 0 };
    const context = gsap.context(() => {
      gsap.timeline({ onComplete: () => setDone(true) })
        .to(counter, { value: 100, duration: 0.9, ease: "power2.inOut", onUpdate: () => { if (count.current) count.current.textContent = String(Math.round(counter.value)).padStart(3, "0"); } })
        .to("[data-loader-inner]", { y: -30, opacity: 0, duration: 0.3, ease: "power2.in" })
        .to(element, { clipPath: "inset(0 0 100% 0)", duration: 0.8, ease: "expo.inOut" }, "-=0.1");
    }, root);
    return () => context.revert();
  }, []);
  if (done) return null;
  return (
    <div ref={root} aria-hidden="true" className="nc-loader fixed inset-0 z-[300] flex items-center justify-center bg-canvas [clip-path:inset(0_0_0%_0)]">
      <div data-loader-inner className="flex flex-col items-center gap-6 text-ink">
        <DotWord className="h-5 sm:h-7" />
        <span ref={count} className="font-mono text-sm tabular-nums text-subtle">000</span>
      </div>
    </div>
  );
}
