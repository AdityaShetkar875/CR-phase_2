"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/components/landing/fx";

const glyphs: Record<string, string[]> = {
  N: ["X...X", "XX..X", "X.X.X", "X..XX", "X...X"],
  E: ["XXXXX", "X....", "XXXX.", "X....", "XXXXX"],
  D: ["XXXX.", "X...X", "X...X", "X...X", "XXXX."],
  L: ["X....", "X....", "X....", "X....", "XXXXX"],
  C: ["XXXXX", "X....", "X....", "X....", "XXXXX"],
  A: ["XXXXX", "X...X", "XXXXX", "X...X", "X...X"],
  S: ["XXXXX", "X....", "XXXXX", "....X", "XXXXX"],
  T: ["XXXXX", "..X..", "..X..", "..X..", "..X.."],
};

const letters = [..."NEEDLECAST"];

/** The name set in dots. In the footer the dots light up out of noise as it scrolls into view. */
export function DotWord({ className, reveal = false }: { className?: string; reveal?: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    if (!reveal || prefersReducedMotion()) return;
    const context = gsap.context(() => {
      gsap.from("[data-lit]", { attr: { r: 0.9 }, opacity: 0.2, duration: 0.7, ease: "power3.out", stagger: { amount: 1.1, from: "random" }, scrollTrigger: { trigger: ref.current, start: "top bottom-=60", once: true } });
    }, ref);
    return () => context.revert();
  }, [reveal]);
  return (
    <svg ref={ref} viewBox={`0 0 ${letters.length * 60 - 10} 50`} className={className} fill="currentColor" aria-hidden="true">
      {letters.flatMap((letter, index) => glyphs[letter].flatMap((row, y) => [...row].map((cell, x) => (
        cell === "X"
          ? <circle key={`${index}-${x}-${y}`} data-lit cx={index * 60 + x * 10 + 5} cy={y * 10 + 5} r="4" />
          : reveal && <circle key={`${index}-${x}-${y}`} cx={index * 60 + x * 10 + 5} cy={y * 10 + 5} r="0.9" opacity="0.3" />
      ))))}
    </svg>
  );
}
