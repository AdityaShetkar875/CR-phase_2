"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type PointerEvent } from "react";
import { signInEnabled } from "@/components/auth/account";
import { ClerkButton, clerkEnabled } from "@/components/auth/clerk";
import { CardFace, HeroWaves } from "@/components/landing/card-face";
import { DotWord } from "@/components/landing/dot-word";
import { Caption, FlipText, gsap, prefersReducedMotion } from "@/components/landing/fx";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/utils";
import { testTotals } from "@/content/landing-scenarios";
import { useCredentialKind } from "@/lib/audit";
import { accountsEnabled, signIn, signUp } from "@/lib/session";

const copy = {
  signin: { eyebrow: "Analyst access", title: "Welcome back.", body: "Continue to your flagged cases, reviews and the audit trail.", cta: "Sign in", busy: "Signing in…" },
  signup: { eyebrow: "New account", title: "Create your account.", body: "Reviews are saved under your name once your account has a role.", cta: "Create account", busy: "Creating account…" },
} as const;
type Mode = keyof typeof copy;

// The global form styles draw boxed fields. These are underlined.
const field = "w-full !rounded-none !border-0 !border-b !border-solid !border-rule-strong !bg-transparent !px-0 !py-2.5 !text-[17px] placeholder:text-subtle focus:!border-ink focus:!shadow-[0_1px_0_0_var(--nc-ink)]";
const label = "!text-[12px] font-medium uppercase tracking-[0.08em] text-subtle";

function strength(password: string) {
  if (!password) return "";
  return password.length < 8 ? "Too short" : password.length < 12 ? "Okay" : "Strong";
}

export function LoginPage() {
  const root = useRef<HTMLElement>(null);
  const router = useRouter();
  const params = useSearchParams();
  // Only pages of this site, so a link cannot send people elsewhere after they sign in.
  const wanted = params.get("next") ?? "";
  const next = /^\/[a-z]+$/.test(wanted) && wanted !== "/login" ? wanted : "/overview";
  const signedIn = useCredentialKind();
  const [mode, setMode] = useState<Mode>(params.get("mode") === "signup" ? "signup" : "signin");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [reveal, setReveal] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const text = copy[mode];

  useEffect(() => {
    if (signedIn) router.replace(next);
  }, [signedIn, router, next]);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const context = gsap.context(() => {
      gsap.from("[data-login-in]", { y: 30, opacity: 0, duration: 1.05, ease: "expo.out", stagger: 0.08 });
      gsap.from("[data-login-visual]", { clipPath: "inset(0 100% 0 0)", duration: 1.25, ease: "expo.inOut" });
    }, root);
    return () => context.revert();
  }, []);

  function tilt(event: PointerEvent<HTMLElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--mx", ((event.clientX - box.left) / box.width - 0.5).toFixed(3));
    event.currentTarget.style.setProperty("--my", ((event.clientY - box.top) / box.height - 0.5).toFixed(3));
  }

  function change(to: Mode) {
    setMode(to);
    setError("");
    setPassword("");
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      // The effect above moves on as soon as the session is stored.
      if (mode === "signup") await signUp(email, name, password);
      else await signIn(email, password, remember);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Sign-in failed.");
      setBusy(false);
    }
  }

  return (
    <main ref={root} className="min-h-screen bg-canvas text-ink">
      <header className="absolute inset-x-0 top-0 z-30">
        <div className="nc-container flex items-center justify-between py-5 lg:py-7">
          <Link href="/" aria-label="Needlecast home" className="text-ink"><DotWord className="h-[18px] sm:h-[22px]" /></Link>
          <Link href="/" className="group inline-flex items-center gap-3 text-[12px] font-medium uppercase tracking-[0.08em] text-subtle no-underline transition-colors hover:text-ink">
            <span aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-x-1">←</span>
            Back to site
          </Link>
        </div>
      </header>

      <div className="grid min-h-screen lg:grid-cols-2">
        <section data-login-visual aria-label="Test results" onPointerMove={tilt} className="pg-hero pg-panel hidden overflow-hidden lg:block">
          <HeroWaves />
          <div className="pg-hero-card" aria-hidden="true"><CardFace /></div>
          <div className="absolute inset-x-10 bottom-10 flex items-end justify-between gap-6">
            <div>
              <p className="m-0 text-[12px] uppercase tracking-[0.08em]">Frauds caught</p>
              <p className="m-0 mt-2 font-serif text-3xl">{testTotals.cascade.tp} of {testTotals.frauds}</p>
            </div>
            <p className="m-0 text-right font-mono text-[12px]">{testTotals.cascade.fp} false alerts · ULB held-out test</p>
          </div>
        </section>

        <section className="flex items-center px-5 pb-12 pt-24 sm:px-10 lg:px-[8vw]">
          <div className="mx-auto w-full max-w-[440px]">
            <div data-login-in><Caption>{text.eyebrow}</Caption></div>
            <h1 data-login-in className="nc-display m-0 mt-4 text-[clamp(2.6rem,4vw,4rem)] !leading-none">{text.title}</h1>
            <p data-login-in className="m-0 mt-4 leading-relaxed text-muted">{text.body}</p>

            {!signInEnabled && <p role="alert" className="mt-10 text-sm text-danger">Sign-in is not set up on this site.</p>}

            {accountsEnabled && (
              <>
                <div data-login-in role="group" aria-label="Sign in or create an account" className="mt-7 inline-flex rounded-lg border border-rule-strong p-1">
                  {(Object.keys(copy) as Mode[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={mode === key}
                      onClick={() => change(key)}
                      className={cn("rounded-md px-4 py-2 text-[12px] font-medium uppercase tracking-[0.08em] transition-colors", mode === key ? "bg-ink text-canvas" : "text-subtle hover:text-ink")}
                    >
                      {copy[key].cta}
                    </button>
                  ))}
                </div>

                <form data-login-in onSubmit={submit} className="mt-6 flex flex-col gap-5">
                  {mode === "signup" && (
                    <label className="block">
                      <span className={label}>Your name</span>
                      <input required autoComplete="name" maxLength={120} value={name} onChange={(event) => setName(event.target.value)} placeholder="Ada Lovelace" className={field} />
                    </label>
                  )}
                  <label className="block">
                    <span className={label}>Email</span>
                    <input type="email" required autoComplete="email" maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" className={field} />
                  </label>
                  <div>
                    <label htmlFor="login-password" className={label}>Password</label>
                    <div className="relative">
                      <input
                        id="login-password"
                        type={reveal ? "text" : "password"}
                        required
                        minLength={mode === "signup" ? 8 : undefined}
                        maxLength={200}
                        autoComplete={mode === "signup" ? "new-password" : "current-password"}
                        aria-describedby={mode === "signup" ? "login-strength" : undefined}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder={mode === "signup" ? "At least 8 characters" : "••••••••"}
                        className={cn(field, "!pr-16")}
                      />
                      <button type="button" onClick={() => setReveal((shown) => !shown)} aria-label={reveal ? "Hide password" : "Show password"} className="absolute inset-y-0 right-0 text-[12px] font-medium uppercase tracking-[0.08em] text-subtle hover:text-ink">
                        {reveal ? "Hide" : "Show"}
                      </button>
                    </div>
                    {mode === "signup" && <p id="login-strength" className="m-0 mt-2 min-h-5 text-[13px] text-subtle">{strength(password)}</p>}
                  </div>
                  {mode === "signin" && (
                    <label className="!flex items-center gap-2 !font-normal text-muted">
                      <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} className="h-4 w-4 accent-[var(--nc-ink)]" />
                      Keep me signed in for 30 days
                    </label>
                  )}
                  <Button type="submit" disabled={busy} className="group w-full rounded-md py-3.5">
                    <FlipText text={busy ? text.busy : text.cta} />
                  </Button>
                  {error && <p role="alert" className="m-0 border-l-2 border-danger pl-4 text-[14px] leading-relaxed text-danger">{error}</p>}
                </form>
              </>
            )}

            {clerkEnabled && (
              <div data-login-in>
                {accountsEnabled ? (
                  <p className="my-5 flex items-center gap-4 text-[12px] uppercase tracking-[0.08em] text-subtle before:h-px before:flex-1 before:bg-rule-strong after:h-px after:flex-1 after:bg-rule-strong">or</p>
                ) : <div className="mt-10" />}
                <ClerkButton next={next} />
              </div>
            )}

            <p data-login-in className="m-0 mt-7 border-t border-rule pt-5 text-[13px] leading-relaxed text-subtle">
              The dashboard is open without an account. Signing in is only needed for the audit trail, and new accounts need a role first.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
