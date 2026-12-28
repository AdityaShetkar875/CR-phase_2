import "@fontsource-variable/space-grotesk/index.css";
import { NeedlecastMark } from "@/components/brand/mark";
import { testTotals } from "@/content/landing-scenarios";
import { count } from "@/lib/format";
import "./hero.css";

/** The front of the payment card, shared by the landing hero and the sign-in page. */
export function CardFace() {
  return (
    <div className="pg-face">
      <span className="pg-face-name">Needlecast</span>
      <span className="pg-face-wave">)))</span>
      <span className="pg-chip" />
      <span className="pg-face-total"><b>{count.format(testTotals.payments)}</b>payments tested</span>
      <span className="pg-face-models">
        <span>First check<b>XGBoost</b></span>
        <span>If unsure<b>QSVM</b></span>
      </span>
      <NeedlecastMark className="pg-face-mark" />
      <span className="pg-face-data">Dataset<b>ULB cards</b></span>
    </div>
  );
}

export function HeroWaves() {
  return (
    <svg className="pg-waves" viewBox="0 0 1440 320" preserveAspectRatio="none" aria-hidden="true">
      <path d="M-100 190C220 60 420 300 760 190S1260 90 1560 210" />
      <path d="M-100 230C260 300 520 90 860 200S1300 280 1560 130" />
      <path d="M-100 150C200 240 560 200 820 260S1250 130 1560 260" />
    </svg>
  );
}
