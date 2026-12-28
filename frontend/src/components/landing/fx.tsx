"use client";

import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/components/ui/utils";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

export { gsap, ScrollTrigger, SplitText };

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Text is measured line by line, so wait for the web fonts before splitting it. */
export function afterFonts(build: () => () => void) {
  let cleanup: (() => void) | undefined;
  let cancelled = false;
  void document.fonts.ready.then(() => { if (!cancelled) cleanup = build(); });
  return () => { cancelled = true; cleanup?.(); };
}

/**
 * Reveals one panel: title letters flip up, body lines rise, outlines draw themselves,
 * details fade in and bars fill. Elements opt in with data attributes.
 */
export function playPanel(panel: Element, timeline = gsap.timeline(), at = 0) {
  const all = (name: string) => panel.querySelectorAll<HTMLElement | SVGElement>(`[data-${name}]`);
  const splits: SplitText[] = [];
  timeline.set([...all("title"), ...all("body"), ...all("art")], { autoAlpha: 1 }, at);
  all("title").forEach((title) => {
    const split = SplitText.create(title, { type: "words,chars" });
    splits.push(split);
    timeline.from(split.chars, { yPercent: 110, rotationX: -80, opacity: 0, transformOrigin: "50% 100%", duration: 1.1, stagger: 0.025, ease: "expo.out" }, at);
  });
  all("body").forEach((body) => {
    const split = SplitText.create(body, { type: "lines", mask: "lines", aria: "none" });
    splits.push(split);
    timeline.from(split.lines, { yPercent: 105, duration: 1, stagger: 0.09, ease: "expo.out" }, at + 0.15);
  });
  if (all("row").length) timeline.from(all("row"), { y: 24, autoAlpha: 0, duration: 0.9, stagger: 0.08, ease: "expo.out" }, at + 0.35);
  if (all("draw").length) timeline.from(all("draw"), { drawSVG: 0, duration: 1.1, stagger: { amount: 0.5 }, ease: "power2.inOut" }, at + 0.2);
  if (all("pop").length) timeline.from(all("pop"), { autoAlpha: 0, y: 8, duration: 0.55, stagger: { amount: 0.6 }, ease: "power2.out" }, at + 0.5);
  if (all("bar").length) timeline.from(all("bar"), { attr: { width: 0 }, duration: 1.2, stagger: 0.1, ease: "expo.out" }, at + 0.6);
  return () => splits.forEach((split) => split.revert());
}

/** Plays each panel once, when it scrolls into view. */
export function playOnScroll(panels: Element[], start = "top 78%") {
  const cleanups: (() => void)[] = [];
  gsap.set(panels.flatMap((panel) => [...panel.querySelectorAll("[data-title],[data-body],[data-art]")]), { autoAlpha: 0 });
  const triggers = panels.map((panel) => ScrollTrigger.create({ trigger: panel, start, once: true, onEnter: () => { cleanups.push(playPanel(panel)); } }));
  return () => { triggers.forEach((trigger) => trigger.kill()); cleanups.forEach((undo) => undo()); };
}

/** Letters roll over when the surrounding link or button is hovered. */
export function FlipText({ text }: { text: string }) {
  const words = text.split(" ");
  const starts = words.map((_, index) => words.slice(0, index).join("").length);
  return (
    <span className="relative">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="select-none">
        {words.map((word, index) => (
          <span key={index}>
            <span className="inline-flex overflow-hidden align-bottom [perspective:400px]">
              {[...word].map((letter, position) => {
                const style = { transitionDelay: `${(starts[index] + position) * 12}ms` };
                const face = "inline-block transition-[translate,rotate] duration-[550ms] ease-snap group-hover:-translate-y-full motion-reduce:transition-none";
                return (
                  <span key={position} className="relative inline-block">
                    <span className={cn(face, "origin-bottom group-hover:[rotate:x_70deg]")} style={style}>{letter}</span>
                    <span className={cn(face, "absolute left-0 top-full origin-top [rotate:x_-70deg] group-hover:[rotate:x_0deg]")} style={style}>{letter}</span>
                  </span>
                );
              })}
            </span>
            {index < words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </span>
  );
}

const linkVariants = {
  dark: "text-canvas [--btn-bg:var(--nc-ink)] [--btn-bg-hover:var(--nc-accent-hover)]",
  outline: "text-ink [--btn-line:var(--nc-rule-strong)] [--btn-line-hover:var(--nc-ink)]",
  light: "text-[#0a1016] [--btn-bg:#f3f5f7] [--btn-bg-hover:#ffffff]",
};

export function CtaLink({ children, variant = "dark", className, ...props }: ComponentProps<typeof Link> & { children: string; variant?: keyof typeof linkVariants }) {
  return (
    <Link
      className={cn("nc-btn group inline-flex min-h-11 items-center justify-center rounded-md px-6 text-[13px] font-medium uppercase tracking-[0.08em] no-underline", linkVariants[variant], className)}
      {...props}
    >
      <FlipText text={children} />
    </Link>
  );
}

export function Caption({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("m-0 text-[13px] font-medium uppercase tracking-[0.08em] text-subtle", className)}>{children}</p>;
}

export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const context = gsap.context(() => {
      gsap.from(ref.current, { y: 30, autoAlpha: 0, duration: 1.1, ease: "expo.out", delay, scrollTrigger: { trigger: ref.current, start: "top 90%", once: true } });
    });
    return () => context.revert();
  }, [delay]);
  return <div ref={ref} className={className}>{children}</div>;
}

/** Section heading whose letters flip up when it scrolls into view. */
export function Headline({ text, className, as: Tag = "h2" }: { text: string; className?: string; as?: "h2" | "h3" | "p" }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const context = gsap.context(() => {
      gsap.from("[data-char]", { yPercent: 90, rotateX: -95, autoAlpha: 0, transformOrigin: "50% 100%", duration: 1.2, ease: "expo.out", stagger: 0.02, scrollTrigger: { trigger: ref.current, start: "top bottom-=60", once: true } });
    }, ref);
    return () => context.revert();
  }, []);
  const words = text.split(" ");
  return (
    <Tag ref={ref} className={cn("nc-display m-0", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, index) => (
          <span key={index}>
            <span className="inline-block whitespace-nowrap [perspective:900px]">
              {[...word].map((letter, position) => <span key={position} data-char className="inline-block">{letter}</span>)}
            </span>
            {index < words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </Tag>
  );
}

export const sectionTitle = "mt-8 text-[clamp(2.1rem,4vw,3.6rem)] text-ink";

/** Types each phrase in turn. The full sentence is given to screen readers by the parent. */
export function TypedPhrase({ phrases, delay }: { phrases: string[]; delay: number }) {
  const [text, setText] = useState(phrases[0]);
  const [moving, setMoving] = useState(false);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let timer = 0;
    let current = 0;
    const type = (length: number) => {
      setMoving(true);
      setText(phrases[current].slice(0, length));
      timer = window.setTimeout(() => (length < phrases[current].length ? type(length + 1) : erase(length)), length < phrases[current].length ? 65 : 2800);
    };
    const erase = (length: number) => {
      setText(phrases[current].slice(0, length));
      if (length > 0) timer = window.setTimeout(() => erase(length - 1), 28);
      else {
        current = (current + 1) % phrases.length;
        timer = window.setTimeout(() => type(1), 260);
      }
    };
    timer = window.setTimeout(() => erase(phrases[0].length), delay);
    return () => window.clearTimeout(timer);
  }, [phrases, delay]);
  return <>{text || "\u200b"}{moving && <span className="nc-caret" />}</>;
}

export function GridLines() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div className="nc-container grid h-full grid-cols-4 lg:grid-cols-12">
        {Array.from({ length: 12 }, (_, index) => (
          <span key={index} className={cn("border-l border-ink/[0.05]", index >= 4 && "hidden lg:block", index === 11 && "border-r")} />
        ))}
      </div>
    </div>
  );
}

export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      if (ref.current) ref.current.style.transform = `scaleX(${distance > 0 ? window.scrollY / distance : 0})`;
    };
    const queue = () => { frame ||= requestAnimationFrame(update); };
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => { window.removeEventListener("scroll", queue); window.removeEventListener("resize", queue); cancelAnimationFrame(frame); };
  }, []);
  return <div ref={ref} aria-hidden="true" className="fixed inset-x-0 bottom-0 z-[100] h-1 origin-left scale-x-0 bg-ink" />;
}
