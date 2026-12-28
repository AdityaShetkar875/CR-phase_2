import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Footer } from "@/components/landing/footer";
import { ScrollProgress } from "@/components/landing/fx";
import { Loader } from "@/components/landing/loader";
import { MarketingNav } from "@/components/landing/marketing-nav";

export const metadata: Metadata = {
  title: "Needlecast — Give uncertain transactions a second opinion",
  description:
    "Hybrid classical and quantum credit-card fraud detection benchmark on the ULB dataset. XGBoost screens every transaction; a QSVM simulator re-scores the uncertainty band.",
  alternates: { canonical: "/" },
};

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-canvas text-ink">
      <noscript><style>{".nc-loader{display:none}"}</style></noscript>
      <a className="skip" href="#landing-content">
        Skip to content
      </a>
      <Loader />
      <MarketingNav />
      <main id="landing-content" tabIndex={-1} className="relative z-10 rounded-b-[28px] bg-canvas outline-none">
        {children}
      </main>
      <Footer />
      <ScrollProgress />
    </div>
  );
}
