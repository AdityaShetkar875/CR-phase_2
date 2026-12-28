/** Small line drawings of the product, drawn from the results in landing-evidence.json. */
import type { ReactNode } from "react";
import { landingEvidence, paymentName, scoreText, testPayments, testSource, testTotals } from "@/content/landing-scenarios";
import { amount, count, percent } from "@/lib/format";

const { caught } = testPayments;
const { band, budget, csv, drift, stream } = landingEvidence;

const ink = "#0a1016";
const slate = "#5b6772";
const line = "#b6d5f8";
const sand = "#e3edf9";
// The dashboard chart colors. The deep ones are dark enough for white text.
const blue = "#257de0";
const teal = "#00b894";
const violet = "#6a4ce2";
const orange = "#f47230";
const red = "#ec4647";
const deepBlue = "#1b64be";
const deepTeal = "#00755e";
const deepRed = "#c22f30";
const blueTint = "#eef5fd";
const tealTint = "#dff6f0";
const redTint = "#fdeaea";
const paper = "#f3f5f7";
const sans = "var(--font-geist-sans), sans-serif";
const mono = "var(--font-geist-mono), monospace";
const serif = "'Newsreader Variable', serif";

function Frame({ title, label, source = testSource, children }: { title: string; label: string; source?: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 420 330" className="block h-full w-full" role="img" aria-label={`${label}. Source: ${source}.`}>
      <rect data-draw x="14" y="14" width="392" height="302" rx="18" fill="#fff" stroke={line} strokeWidth="1.5" />
      <text data-pop x="36" y="50" fontFamily={sans} fontSize="13" fontWeight="500" fill={slate}>{title}</text>
      <text data-pop x="388" y="304" textAnchor="end" fontFamily={sans} fontSize="10.5" fill={slate}>{source}</text>
      {children}
    </svg>
  );
}

function T({ x, y, children, size = 13, fill = ink, font = sans, anchor }: { x: number; y: number; children: ReactNode; size?: number; fill?: string; font?: string; anchor?: "middle" | "end" }) {
  return <text data-pop x={x} y={y} fontFamily={font} fontSize={size} fill={fill} textAnchor={anchor}>{children}</text>;
}

function Bar({ x, y, width, value, color = blue, height = 8 }: { x: number; y: number; width: number; value: number; color?: string; height?: number }) {
  return (
    <>
      <rect x={x} y={y} width={width} height={height} rx={height / 2} fill={sand} />
      <rect data-bar x={x} y={y} width={width * value} height={height} rx={height / 2} fill={color} />
    </>
  );
}

function Pill({ x, y, width, children, color }: { x: number; y: number; width: number; children: string; color?: string }) {
  return (
    <g data-pop>
      <rect x={x} y={y} width={width} height="26" rx="13" fill={color ?? "#fff"} stroke={color ?? line} />
      <text x={x + width / 2} y={y + 17} textAnchor="middle" fontFamily={sans} fontSize="11.5" fill={color ? "#fff" : ink}>{children}</text>
    </g>
  );
}

/** A clockwise arc from the top of the gauge. */
function arc(value: number) {
  const angle = value * 2 * Math.PI;
  return `M108 98A52 52 0 ${value > 0.5 ? 1 : 0} 1 ${(108 + 52 * Math.sin(angle)).toFixed(2)} ${(150 - 52 * Math.cos(angle)).toFixed(2)}`;
}

export function ScreenArt() {
  const { xgboost, frauds } = testTotals;
  const metrics = [["Recall", xgboost.recall], ["F1", xgboost.f1], ["Average precision", xgboost.average_precision], ["ROC AUC", xgboost.roc_auc]] as const;
  return (
    <Frame title="XGBoost on the ULB test" label={`XGBoost alone had ${percent.format(xgboost.precision)} precision and caught ${xgboost.tp} of ${frauds} frauds`}>
      <circle cx="108" cy="150" r="52" fill="none" stroke={sand} strokeWidth="12" />
      <path data-draw d={arc(xgboost.precision)} fill="none" stroke={blue} strokeWidth="12" strokeLinecap="round" />
      <T x={108} y={158} size={24} font={serif} anchor="middle">{percent.format(xgboost.precision)}</T>
      <T x={108} y={232} size={12} fill={slate} anchor="middle">precision</T>
      {metrics.map(([name, value], index) => (
        <g key={name}>
          <T x={204} y={92 + index * 42} size={12} fill={slate}>{name}</T>
          <T x={380} y={92 + index * 42} size={12} font={mono} anchor="end">{value.toFixed(4)}</T>
          <Bar x={204} y={99 + index * 42} width={176} value={value} color={blue} />
        </g>
      ))}
      <Pill x={36} y={272} width={176} color={deepBlue}>{`${xgboost.tp} of ${frauds} frauds caught`}</Pill>
    </Frame>
  );
}

export function FirstScoreArt() {
  const reasons = caught.reasons.filter(([, value]) => value > 0).slice(0, 4);
  return (
    <Frame title={paymentName(caught)} label={`XGBoost gives this payment a fraud score of ${percent.format(caught.classical)}, with the features that raised it most`}>
      <circle cx="108" cy="150" r="52" fill="none" stroke={sand} strokeWidth="12" />
      <path data-draw d={arc(caught.classical)} fill="none" stroke={blue} strokeWidth="12" strokeLinecap="round" />
      <T x={108} y={158} size={24} font={serif} anchor="middle">{percent.format(caught.classical)}</T>
      <T x={108} y={232} size={12} fill={slate} anchor="middle">fraud score</T>
      {reasons.map(([name, value], index) => (
        <g key={name}>
          <T x={204} y={92 + index * 42} size={12} fill={slate}>{name}</T>
          <T x={380} y={92 + index * 42} size={12} font={mono} anchor="end">+{value.toFixed(2)}</T>
          <Bar x={204} y={99 + index * 42} width={176} value={value / 1.5} color={red} />
        </g>
      ))}
      <Pill x={36} y={272} width={150} color={deepBlue}>Not sure: ask again</Pill>
    </Frame>
  );
}

export function RecheckArt() {
  // Log-odds spacing keeps the very low and very high scores apart.
  const x = (value: number) => 40 + ((Math.log(value / (1 - value)) + 10) / 16) * 340;
  const low = x(band.low);
  const high = x(band.high);
  return (
    <Frame title="The uncertain band" label={`Fraud scores from ${percent.format(band.low)} to ${percent.format(band.high)} get a second opinion. That was ${band.inside} of the test payments`}>
      <rect data-pop x={low} y="96" width={high - low} height="92" rx="12" fill={tealTint} stroke={teal} strokeDasharray="4 4" />
      <line data-draw x1="40" x2="380" y1="142" y2="142" stroke={line} strokeWidth="2" />
      {Object.values(testPayments).map(({ number, classical, route }) => (
        <circle key={number} data-pop cx={x(classical)} cy="142" r={route === "quantum_rescored" ? 9 : 6} fill={route === "quantum_rescored" ? teal : "#fff"} stroke={route === "quantum_rescored" ? teal : blue} strokeWidth="1.5" />
      ))}
      <T x={low} y={86} size={12} font={mono} anchor="middle">{percent.format(band.low)}</T>
      <T x={high} y={86} size={12} font={mono} anchor="middle">{percent.format(band.high)}</T>
      <T x={40} y={212} size={12} fill={slate}>{count.format(band.below)} below</T>
      <T x={(low + high) / 2} y={212} size={12} anchor="middle">{count.format(band.inside)} re-checked</T>
      <T x={384} y={212} size={12} fill={slate} anchor="end">{count.format(band.above)} above</T>
      <Pill x={36} y={248} width={216} color={deepTeal}>{`${percent.format(band.inside / (band.below + band.inside + band.above))} got a second opinion`}</Pill>
    </Frame>
  );
}

export function DecideArt() {
  const threshold = 36 + 348 * caught.threshold;
  return (
    <Frame title={paymentName(caught)} label="Both model scores and the combined score, compared with the review threshold">
      {([["XGBoost", caught.classical, blue], ["Second opinion", caught.quantum ?? 0, teal], ["Combined score", caught.final, orange]] as const).map(([name, value, color], index) => (
        <g key={name}><T x={36} y={84 + index * 44}>{name}</T><T x={384} y={84 + index * 44} font={mono} anchor="end">{percent.format(value)}</T><Bar x={36} y={92 + index * 44} width={348} value={value} color={color} height={10} /></g>
      ))}
      <line data-pop x1={threshold} x2={threshold} y1="192" y2="203" stroke={red} strokeWidth="1.5" />
      <T x={threshold} y={216} size={12} fill={slate} anchor="middle">{`review above ${percent.format(caught.threshold)}`}</T>
      <Pill x={36} y={242} width={118} color={deepRed}>Send to review</Pill><Pill x={164} y={242} width={150}>Actual outcome: fraud</Pill>
    </Frame>
  );
}

export function ReasonArt() {
  return (
    <Frame title={`Why ${paymentName(caught).toLowerCase()} was flagged`} label="How much each feature raised or lowered the XGBoost score">
      <line data-draw x1="190" x2="190" y1="66" y2="254" stroke={line} />
      {caught.reasons.map(([name, value], index) => {
        const y = 70 + index * 31;
        const width = Math.abs(value) * 105;
        const up = value > 0;
        return (
          <g key={name}>
            <rect data-pop x={up ? 190 : 190 - width} y={y} width={width} height="16" rx="4" fill={up ? red : blue} />
            <T x={up ? 180 : 200} y={y + 12.5} size={12} anchor={up ? "end" : undefined}>{name}</T>
            <T x={up ? 198 + width : 182 - width} y={y + 12.5} size={11.5} font={mono} fill={slate} anchor={up ? undefined : "end"}>{`${up ? "+" : "−"}${Math.abs(value).toFixed(2)}`}</T>
          </g>
        );
      })}
      <Pill x={36} y={274} width={96} color={deepRed}>raises risk</Pill><Pill x={142} y={274} width={96} color={deepBlue}>lowers risk</Pill>
    </Frame>
  );
}

export function StreamArt() {
  return (
    <Frame title="Live stream" label="Five generated payments from the demo stream, with the scores the model gave them" source="recorded demo stream">
      {stream.map(({ number, amount: value, final, decision, route }, index) => {
        const flagged = decision === "review";
        return (
          <g key={number}>
            <rect data-pop x="36" y={68 + index * 42} width="348" height="34" rx="10" fill={flagged ? redTint : blueTint} stroke={flagged ? red : "none"} />
            <T x={52} y={89 + index * 42} font={mono} size={12}>{number}</T>
            <T x={84} y={89 + index * 42} font={mono} size={12}>{amount.format(value)}</T>
            <T x={156} y={89 + index * 42} font={mono} size={12}>{scoreText(final)}</T>
            <T x={370} y={89 + index * 42} size={12} fill={flagged ? deepRed : slate} anchor="end">{`${flagged ? "Flagged" : "Cleared"}${route === "quantum_rescored" ? ", re-checked" : ""}`}</T>
          </g>
        );
      })}
    </Frame>
  );
}

export function CasesArt() {
  const reasons = caught.reasons.filter(([, value]) => value > 0).slice(0, 3).map(([name]) => name);
  const evidence = [
    `XGBoost ${percent.format(caught.classical)}, second opinion ${percent.format(caught.quantum ?? 0)}`,
    `Final score ${percent.format(caught.final)}, threshold ${percent.format(caught.threshold)}`,
    `${reasons.slice(0, 2).join(", ")} and ${reasons[2]} raised the score most`,
  ];
  return (
    <Frame title={paymentName(caught)} label={`A case with its evidence: ${evidence.join(". ")}. The actual outcome was fraud`}>
      {evidence.map((item, index) => (
        <g key={item}>
          <rect data-pop x="36" y={72 + index * 46} width="348" height="36" rx="11" fill={blueTint} />
          <circle data-pop cx="58" cy={90 + index * 46} r="9" fill={blue} />
          <path data-draw d={`M53.5 ${90 + index * 46} l3.2 3.4 l6 -6.8`} stroke={paper} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <T x={80} y={94.5 + index * 46}>{item}</T>
        </g>
      ))}
      <Pill x={36} y={228} width={122} color={deepRed}>Confirmed fraud</Pill><Pill x={168} y={228} width={78}>Genuine</Pill><Pill x={256} y={228} width={104}>PDF report</Pill>
    </Frame>
  );
}

export function BudgetArt() {
  const x = (reviews: number) => 44 + (reviews / 200) * 340;
  const y = (frauds: number) => 246 - (frauds / budget.frauds) * 172;
  return (
    <Frame title="Frauds caught by review budget" label={`Reviewing ${budget.reviews} payments catches ${budget.caught} of ${budget.frauds} frauds. Reviewing 200 catches ${budget.points[budget.points.length - 1][1]}`}>
      <path data-draw d="M44 246H384M44 246V74" stroke={line} strokeWidth="1.5" fill="none" />
      <path data-draw d={`M${budget.points.map(([reviews, frauds]) => `${x(reviews).toFixed(1)} ${y(frauds).toFixed(1)}`).join("L")}`} stroke={orange} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <line data-pop x1={x(budget.reviews)} x2={x(budget.reviews)} y1="74" y2="246" stroke={violet} strokeDasharray="4 5" />
      <circle data-pop cx={x(budget.reviews)} cy={y(budget.caught)} r="8" fill="#fff" stroke={orange} strokeWidth="3" />
      <T x={x(budget.reviews) + 14} y={150} size={13}>{`${budget.reviews} reviews`}</T>
      <T x={x(budget.reviews) + 14} y={170} size={13}>{`${budget.caught} of ${budget.frauds} frauds caught`}</T>
      <T x={44} y={268} size={12} fill={slate}>0 reviews</T><T x={384} y={268} size={12} fill={slate} anchor="end">200 reviews</T>
    </Frame>
  );
}

export function MonitorArt() {
  const most = Number(drift[0][1]);
  return (
    <Frame title="Drift check with V14 shifted on purpose" label="Change in each input after V14 was shifted in the ULB test. Only V14 passes the warning limit of 0.20" source="ULB test, V14 shifted">
      {drift.slice(0, 5).map(([name, value], index) => (
        <g key={name}>
          <T x={36} y={86 + index * 34} size={12.5}>{name}</T>
          <Bar x={96} y={77 + index * 34} width={232} value={Number(value) / most} color={Number(value) >= 0.2 ? red : blue} height={10} />
          <T x={384} y={86 + index * 34} size={12} font={mono} anchor="end">{Number(value).toFixed(2)}</T>
        </g>
      ))}
      <T x={36} y={252} size={12} fill={slate}>Warning limit 0.20</T>
      <Pill x={36} y={268} width={122} color={deepRed}>Drift warning</Pill>
    </Frame>
  );
}

export function UploadArt() {
  return (
    <Frame title="transactions.csv" label="The first rows of the demo CSV, one transaction per row" source="demo stream inputs">
      {["V1", "V2", "…", "V28", "Amount"].map((name, index) => <T key={name} x={44 + index * 72} y={88} font={mono} size={12} fill={slate}>{name}</T>)}
      <line data-draw x1="36" x2="384" y1="102" y2="102" stroke={line} />
      {csv.map(([v1, v2, v28, value], y) => [v1.toFixed(2), v2.toFixed(2), "…", v28.toFixed(2), value.toFixed(2)].map((cell, x) => <T key={`${x}${y}`} x={44 + x * 72} y={130 + y * 34} font={mono} size={12}>{cell}</T>))}
      <Pill x={36} y={266} width={112} color={deepBlue}>Checked first</Pill>
    </Frame>
  );
}

export function DiagramArt() {
  return (
    <svg viewBox="0 0 1200 430" className="mx-auto block w-full min-w-[860px]" role="img" aria-label="29 transaction features enter XGBoost. Scores outside the uncertain band go straight to a decision. Scores inside it pass through PCA, eight simulated qubits and a support vector machine before the decision.">
      <g data-pop><rect x="20" y="90" width="150" height="110" rx="16" fill={blueTint} stroke={blue} /><text x="95" y="146" textAnchor="middle" fontFamily={serif} fontSize="38" fill={ink}>29</text><text x="95" y="174" textAnchor="middle" fontFamily={sans} fontSize="14" fill={slate}>features</text></g>
      <path data-draw d="M170 145H250" stroke={blue} strokeWidth="1.6" fill="none" />
      <g data-pop><rect x="250" y="90" width="180" height="110" rx="16" fill={deepBlue} /><text x="340" y="142" textAnchor="middle" fontFamily={serif} fontSize="27" fill={paper}>XGBoost</text><text x="340" y="170" textAnchor="middle" fontFamily={sans} fontSize="14" fill="#e3edf9">every payment</text></g>
      <path data-draw d="M430 145H1000" stroke={blue} strokeWidth="1.8" fill="none" />
      <text data-pop x="715" y="130" textAnchor="middle" fontFamily={sans} fontSize="14" fill={slate}>confident: decide now</text>
      <path data-pop d="M340 200V310H440" stroke={teal} strokeWidth="1.6" strokeDasharray="5 5" fill="none" />
      <text data-pop x="326" y="262" textAnchor="end" fontFamily={sans} fontSize="14" fill={slate}>unsure: second opinion</text>
      <g data-pop><rect x="440" y="264" width="130" height="92" rx="14" fill={tealTint} stroke={teal} /><text x="505" y="308" textAnchor="middle" fontFamily={serif} fontSize="24" fill={ink}>PCA</text><text x="505" y="332" textAnchor="middle" fontFamily={sans} fontSize="13" fill={slate}>29 to 8 values</text></g>
      <path data-draw d="M570 310H610" stroke={teal} strokeWidth="1.6" />
      {Array.from({ length: 8 }, (_, index) => <g key={index}><line data-draw x1="610" x2="810" y1={226 + index * 24} y2={226 + index * 24} stroke={teal} strokeWidth="1.2" /><rect data-pop x="695" y={218 + index * 24} width="30" height="16" rx="4" fill={teal} /></g>)}
      <text data-pop x="710" y="424" textAnchor="middle" fontFamily={sans} fontSize="14" fill={slate}>8 simulated qubits</text>
      <path data-draw d="M810 310H850" stroke={teal} strokeWidth="1.6" />
      <g data-pop><rect x="850" y="264" width="110" height="92" rx="14" fill={tealTint} stroke={teal} /><text x="905" y="308" textAnchor="middle" fontFamily={serif} fontSize="24" fill={ink}>SVM</text><text x="905" y="332" textAnchor="middle" fontFamily={sans} fontSize="13" fill={slate}>similarity</text></g>
      <path data-draw d="M960 310H1085V200" stroke={teal} strokeWidth="1.6" fill="none" />
      <g data-pop><rect x="1000" y="90" width="180" height="110" rx="16" fill="#fff3ec" stroke={orange} strokeWidth="1.5" /><text x="1090" y="142" textAnchor="middle" fontFamily={serif} fontSize="27" fill={ink}>Decision</text><text x="1090" y="170" textAnchor="middle" fontFamily={sans} fontSize="14" fill={slate}>clear or review</text></g>
      <text data-pop x="20" y="40" fontFamily={sans} fontSize="14" fill={slate}>If the second check runs out of time, the first model&apos;s decision stands.</text>
    </svg>
  );
}
