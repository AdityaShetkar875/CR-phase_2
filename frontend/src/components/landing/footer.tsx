"use client";

import Link from "next/link";
import { DotWord } from "@/components/landing/dot-word";
import { CtaLink, FlipText, Headline } from "@/components/landing/fx";
import { dashboardSections } from "@/components/layout/navigation";

const columns = [
  { title: "Workspace", links: dashboardSections.filter((item) => item.group === "Analyst desk" || item.href === "/scoring").map(({ label, href }) => [label, href]) },
  { title: "Evidence", links: dashboardSections.filter((item) => ["/data", "/reduction", "/comparison", "/diagnostics", "/standards", "/roadmap"].includes(item.href)).map(({ label, href }) => [label, href]) },
];

export function Footer() {
  return (
    <footer id="site-footer" className="relative -mt-7 bg-panel pt-7 text-on-panel">
      <div className="nc-container pt-24 lg:pt-32">
        <Headline as="p" text="Look twice before you decide." className="max-w-[16ch] text-[clamp(2.4rem,5.4vw,5.2rem)] !leading-[1.04]" />
        <div className="mt-12"><CtaLink href="/overview" variant="light">Open dashboard</CtaLink></div>
        <div className="mt-24 grid gap-12 border-t border-[#47525c] pt-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <p className="m-0 max-w-sm text-[16px] leading-relaxed text-stone">Needlecast is a research prototype that pairs XGBoost with a simulated quantum model to review card payments. It is not a payment-decision system.</p>
          {columns.map(({ title, links }) => (
            <nav key={title} aria-label={title}>
              <p className="m-0 text-[14px] text-stone">{title}</p>
              <ul className="m-0 mt-5 list-none space-y-2.5 p-0">
                {links.map(([label, href]) => <li key={href}><Link href={href} className="group inline-block text-on-panel no-underline"><FlipText text={label} /></Link></li>)}
              </ul>
            </nav>
          ))}
          <nav aria-label="Sources">
            <p className="m-0 text-[14px] text-stone">Sources</p>
            <ul className="m-0 mt-5 list-none space-y-2.5 p-0">
              <li><a href="https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud" target="_blank" rel="noreferrer" className="group inline-block text-on-panel no-underline"><FlipText text="ULB dataset" /></a></li>
            </ul>
          </nav>
        </div>
        <DotWord reveal className="mt-24 w-full" />
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#47525c] py-7 text-[14px] text-stone">
          <span>Needlecast v{process.env.NEXT_PUBLIC_APP_VERSION}, MIT License</span>
          <Link href="/#top" className="group text-stone no-underline"><FlipText text="Back to top" /></Link>
        </div>
      </div>
    </footer>
  );
}
