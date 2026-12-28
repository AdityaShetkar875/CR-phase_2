"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { NeedlecastMark } from "@/components/brand/mark";
import { ContactlessIcon, PaymentChip } from "@/components/brand/payment-chip";
import { gsap, prefersReducedMotion } from "@/components/landing/fx";
import type { HeroMoment } from "@/components/landing/hero-section";
import { cn } from "@/components/ui/utils";

const rest = { x: 7, y: -20, z: 3 };

function Notice({ mark, title, detail, className }: { mark: string; title: string; detail: string; className: string }) {
  return (
    <div data-notice className={cn("nc-glass absolute flex items-center gap-3 rounded-2xl p-2.5 pr-5 text-left text-[#1c1140]", className)}>
      <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1c1140] font-mono text-[12px] font-medium text-[#ffffff]">{mark}</span>
      <span>
        <span className="block whitespace-nowrap text-[14px] font-semibold leading-tight">{title}</span>
        <span className="mt-0.5 block whitespace-nowrap text-[12px] leading-tight text-[#463a6e]">{detail}</span>
      </span>
    </div>
  );
}

/** A credit card you can turn by dragging. A click or tap moves to the next test payment. */
export function HeroCard({ moment, onNext }: { moment: HeroMoment; onNext: () => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLSpanElement>(null);
  const turn = useRef({ x: rest.x, y: rest.y, goalX: rest.x, goalY: rest.y, dragging: false, moved: false, startX: 0, startY: 0, fromX: 0, fromY: 0 });

  useEffect(() => {
    const still = prefersReducedMotion();
    let frame = 0;
    let visible = true;
    const draw = (time: number) => {
      const state = turn.current;
      const sway = still || state.dragging ? 0 : Math.sin(time / 1700);
      const ease = still ? 1 : 0.09;
      state.x += (state.goalX + sway * 1.6 - state.x) * ease;
      state.y += (state.goalY + sway * 4 - state.y) * ease;
      if (card.current) card.current.style.transform = `rotateX(${state.x.toFixed(2)}deg) rotateY(${state.y.toFixed(2)}deg) rotateZ(${rest.z}deg)`;
      frame = visible ? requestAnimationFrame(draw) : 0;
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(draw);
    });
    if (stage.current) observer.observe(stage.current);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const context = gsap.context(() => {
      gsap.fromTo("[data-notice]", { y: 14, autoAlpha: 0, scale: 0.95 }, { y: 0, autoAlpha: 1, scale: 1, duration: 0.6, ease: "expo.out", stagger: 0.14, delay: 0.25 });
    }, stage);
    return () => context.revert();
  }, [moment]);

  function press(event: PointerEvent<HTMLButtonElement>) {
    const state = turn.current;
    Object.assign(state, { dragging: true, moved: false, startX: event.clientX, startY: event.clientY, fromX: state.goalX, fromY: state.goalY });
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function drag(event: PointerEvent<HTMLButtonElement>) {
    const state = turn.current;
    if (!state.dragging) return;
    const x = event.clientX - state.startX;
    const y = event.clientY - state.startY;
    if (Math.hypot(x, y) > 6) state.moved = true;
    state.goalY = state.fromY + x * 0.5;
    state.goalX = Math.max(-35, Math.min(35, state.fromX - y * 0.3));
  }
  /** Settle on whichever face is nearer. */
  function release() {
    const state = turn.current;
    if (!state.dragging) return;
    state.dragging = false;
    state.goalX = rest.x;
    state.goalY = rest.y + Math.round((state.goalY - rest.y) / 180) * 180;
  }
  function next() {
    const state = turn.current;
    if (state.moved) { state.moved = false; return; }
    if (!prefersReducedMotion()) state.goalY = rest.y + (Math.floor((state.goalY - rest.y) / 360) + 1) * 360;
    onNext();
  }

  return (
    <div ref={stage} className="relative h-[clamp(300px,42svh,400px)] w-fit lg:h-[min(560px,66svh)]" style={{ perspective: "1300px" }}>
      <button
        type="button"
        onClick={next}
        onPointerDown={press}
        onPointerMove={drag}
        onPointerUp={release}
        onPointerCancel={release}
        className="block h-full touch-pan-y cursor-grab rounded-[8%] border-0 bg-transparent p-0 active:cursor-grabbing"
      >
        <span className="sr-only">Test payment: {moment.name}. Show the next one</span>
        <span ref={card} aria-hidden="true" className="relative block aspect-[0.63] h-full [transform-style:preserve-3d]" style={{ transform: `rotateX(${rest.x}deg) rotateY(${rest.y}deg) rotateZ(${rest.z}deg)` }}>
          {[-3, -2, -1, 0, 1, 2].map((depth) => (
            <span key={depth} className="absolute inset-0 rounded-[22px] bg-[#6d4fd0]" style={{ transform: `translateZ(${depth}px)` }} />
          ))}
          <span className="nc-card-face absolute inset-0 block overflow-hidden rounded-[22px] text-left text-[#ffffff] [backface-visibility:hidden]" style={{ transform: "translateZ(3px)" }}>
            <svg viewBox="0 0 315 500" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <defs>
                <linearGradient id="hc-wave" x1="0" x2="1"><stop offset="0" stopColor="#c9a6ff" stopOpacity="0.55" /><stop offset="1" stopColor="#c9a6ff" stopOpacity="0" /></linearGradient>
                <linearGradient id="hc-shade" x1="0" x2="1"><stop offset="0" stopColor="#3a1aa0" stopOpacity="0.75" /><stop offset="1" stopColor="#3a1aa0" stopOpacity="0" /></linearGradient>
              </defs>
              <path d="M0 168 C80 125 150 135 215 200 S290 290 315 300 V330 C280 318 235 270 195 232 S90 170 0 205Z" fill="url(#hc-shade)" />
              <path d="M0 205 C90 170 155 192 195 232 S280 318 315 330 V338 C275 326 230 285 185 252 S85 205 0 238Z" fill="url(#hc-wave)" />
              <path d="M0 372 C90 340 180 365 315 430" stroke="#e3c8ff" strokeOpacity="0.35" strokeWidth="2" fill="none" />
            </svg>
            <span className="absolute inset-0 flex flex-col p-[9%]">
              <span className="text-[clamp(1.25rem,3svh,1.75rem)] font-semibold leading-none tracking-[-0.03em]">Needlecast</span>
              <span className="mt-[24%] flex items-center gap-[5%]">
                <PaymentChip className="w-[21%]" />
                <ContactlessIcon className="h-7 w-7" />
              </span>
              <span className="mt-auto flex items-end justify-between">
                <NeedlecastMark className="h-11 w-11" strokeWidth={2} />
                <span className="font-mono text-[15px] tracking-[0.04em]">{moment.reference}</span>
              </span>
            </span>
          </span>
          <span className="nc-card-face absolute inset-0 block overflow-hidden rounded-[22px] text-left text-[#ffffff] [backface-visibility:hidden]" style={{ transform: "rotateY(180deg) translateZ(3px)" }}>
            <span className="absolute inset-x-0 top-[10%] h-[13%] bg-[#150a35]" />
            <span className="absolute inset-x-[9%] top-[30%] flex h-[8%] items-center justify-end rounded bg-[#f3f5f7] px-3 font-mono text-[14px] text-[#0a1016]">{moment.reference}</span>
            <span className="nc-display absolute inset-x-[9%] top-[46%] text-[1.5rem]">Checked once. Checked again when unsure.</span>
            <span className="absolute inset-x-[9%] bottom-[7%] text-[12px] text-[#ffffff]">A real payment from the ULB test. The dataset has no names or card numbers.</span>
          </span>
        </span>
      </button>
      <div aria-live="polite" className="pointer-events-none">
        <Notice mark="XGB" title={moment.first} detail={moment.firstDetail} className="-right-[30%] top-[17%] sm:-right-[38%] sm:top-[4%]" />
        <Notice mark={moment.mark} title={moment.outcome} detail={moment.outcomeDetail} className="-right-[30%] bottom-[14%] sm:-right-[34%] sm:bottom-[14%]" />
      </div>
    </div>
  );
}
