"use client";

import { useState } from "react";
import { PageIntro } from "@/components/common/page-intro";
import { KpiStrip } from "@/components/dashboard/primitives";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableScroll } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import standards from "@/content/standards.json";
import evidence from "@/content/standards-evidence.json";

const tones: Record<string, BadgeTone> = { "In place": "ok", Partly: "warn", Gaps: "danger", Missing: "danger" };
const share = (value: number, digits = 2) => `${(value * 100).toFixed(digits)}%`;
const decimal = (value: number) => value.toFixed(4);
const range = ([low, high]: number[]) => `${share(low!, 1)} to ${share(high!, 1)}`;

const demo = evidence.runs.find((run) => run.seed === evidence.seed)!;
const gap = evidence.average_precision_gap;
const metrics = [
  ["Average precision", "average_precision", decimal],
  ["ROC AUC", "roc_auc", decimal],
  ["Precision", "precision", share],
  ["Recall", "recall", share],
  ["Specificity", "specificity", (value: number) => share(value, 3)],
  ["F1", "f1", decimal],
  ["F2", "f2", decimal],
  ["Matthews correlation", "mcc", decimal],
  ["Accuracy", "accuracy", (value: number) => share(value, 3)],
] as const;

function Status({ value }: { value: string }) {
  return <Badge tone={tones[value]}>{value}</Badge>;
}

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function Grid({ label, columns, rows }: { label: string; columns: string[]; rows: React.ReactNode[][] }) {
  return (
    <TableScroll label={label}>
      <Table className={columns.length > 4 ? "min-w-[860px]" : columns.length > 2 ? "min-w-[640px]" : undefined}>
        <TableHeader>
          <TableRow>{columns.map((name) => <TableHead key={name}>{name}</TableHead>)}</TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, index) => (
            <TableRow key={index}>
              {row.map((cell, column) => <TableCell key={columns[column]} className="align-top">{cell}</TableCell>)}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableScroll>
  );
}

function PerformanceReport() {
  return (
    <div className="space-y-4">
      <Section
        title="Held-out ULB results"
        description={`${evidence.test_transactions.toLocaleString("en-US")} test payments with ${evidence.test_fraud} frauds. Seed 42 is the model on this website.`}
      >
        <Grid
          label="Performance metrics"
          columns={["Metric", "XGBoost, seed 42", "Cascade, seed 42", "XGBoost, 5 seeds", "Cascade, 5 seeds"]}
          rows={[
            ...metrics.map(([label, key, format]) => [
              label,
              format(demo.xgboost[key]),
              format(demo.cascade[key]),
              format(evidence.mean.xgboost[key]),
              format(evidence.mean.cascade[key]),
            ]),
            ...([["Frauds caught", "tp"], ["False alerts", "fp"], ["Frauds missed", "fn"], ["Correct clears", "tn"]] as const).map(([label, key]) => [
              label,
              ...[demo.xgboost, demo.cascade, evidence.mean.xgboost, evidence.mean.cascade].map((arm) =>
                arm[key].toLocaleString("en-US", { maximumFractionDigits: 1 }),
              ),
            ]),
          ]}
        />
        <p className="mb-0 mt-3 text-sm text-muted">
          Accuracy says little here. Calling every payment genuine would score{" "}
          {share(1 - evidence.test_fraud / evidence.test_transactions)}.
        </p>
      </Section>
      <Section
        title="How sure are we?"
        description="With 75 frauds, small differences can happen by chance."
      >
        <Grid
          label="Uncertainty and significance"
          columns={["Check", "Result", "Meaning"]}
          rows={[
            ["Recall, 95% interval", range(evidence.recall_interval), "Both models caught the same number of frauds."],
            ["Precision, 95% interval", `XGBoost ${range(evidence.precision_interval.xgboost)}. Cascade ${range(evidence.precision_interval.cascade)}.`, "The ranges overlap almost completely."],
            ["McNemar test on decisions", `p = ${demo.mcnemar.p.toFixed(2)}`, "At seed 42 the models disagree on one payment. No seed shows a significant difference."],
            ["Average precision gap, seed 42", `${gap.seed_42.toFixed(4)}, 95% interval ${gap.interval[0]!.toFixed(4)} to ${gap.interval[1]!.toFixed(4)}`, "The interval includes zero, so this is not proof of an improvement."],
            ["Average precision gap, 5 seeds", `${gap.mean.toFixed(4)}, paired t-test p = ${gap.paired_t_p.toFixed(3)}`, "The gain repeats across seeds. All seeds share one test set, so this does not show it would hold on new payments."],
            ["Response time", `p50 ${evidence.latency_ms.p50_ms.toFixed(2)} ms, p95 ${evidence.latency_ms.p95_ms.toFixed(2)} ms, p99 ${evidence.latency_ms.p99_ms.toFixed(2)} ms`, "Model scoring on a laptop CPU, without network time. The QSVM is simulated."],
          ]}
        />
      </Section>
      <Section title="Test method" description="Our evidence beside the matching clauses in ISO/IEC TS 4213.">
        <Grid
          label="ISO/IEC TS 4213 clauses"
          columns={["Clause", "Topic", "Status", "What we did"]}
          rows={standards.controls.map((item) => [item.clause, item.topic, <Status key="s" value={item.status} />, item.text])}
        />
      </Section>
    </div>
  );
}

function RiskRegister() {
  const risks = [...standards.risks].sort((a, b) => b.likelihood * b.impact - a.likelihood * a.impact);
  return (
    <Section
      title="Risk register"
      description="Score = likelihood × impact, each from 1 to 3, with today's controls. These are the team's draft ratings, not measured values."
    >
      <Grid
        label="Risk register"
        columns={["ID", "Risk", "Score", "Control today", "Next step", "Owner"]}
        rows={risks.map((item) => {
          const score = item.likelihood * item.impact;
          return [
            item.id,
            item.risk,
            <Badge key="s" tone={score >= 6 ? "danger" : score >= 3 ? "warn" : "ok"}>
              {score} {score >= 6 ? "High" : score >= 3 ? "Medium" : "Low"}
            </Badge>,
            item.control,
            item.next,
            item.owner,
          ];
        })}
      />
    </Section>
  );
}

function Policy() {
  return (
    <div className="space-y-4">
      <Section title="AI policy" description="Draft. It takes effect when the team approves it.">
        <ol className="m-0 grid list-none grid-cols-1 gap-x-8 gap-y-5 p-0 md:grid-cols-2">
          {standards.policy.map((item) => (
            <li key={item.title}>
              <h3 className="m-0 text-[15px] font-medium text-ink">{item.title}</h3>
              <p className="mb-0 mt-1 text-sm text-muted">{item.text}</p>
            </li>
          ))}
        </ol>
      </Section>
      <Section title="Owners" description="Roles are set. The team still has to put a name to each one.">
        <Grid label="Owners" columns={["Role", "Responsible for"]} rows={standards.owners.map((item) => [item.role, item.duty])} />
      </Section>
      <Section title="Review schedule" description="Planned reviews. None has been completed yet.">
        <Grid label="Review schedule" columns={["When", "What is checked", "Owner"]} rows={standards.reviews.map((item) => [item.when, item.what, item.owner])} />
      </Section>
    </div>
  );
}

export default function StandardsPage() {
  const [tab, setTab] = useState("performance");
  const high = standards.risks.filter((item) => item.likelihood * item.impact >= 6).length;
  const missing = standards.security.filter((item) => item.status === "Missing").length;
  return (
    <>
      <PageIntro
        eyebrow="Governance"
        title="Standards"
        description="How Needlecast lines up with four ISO/IEC standards, and what is still missing."
      />
      <KpiStrip
        columns={4}
        items={[
          { label: "Standards reviewed", value: standards.standards.length, hint: "Self-assessed, not certified" },
          { label: "Risks recorded", value: standards.risks.length, hint: `${high} rated high` },
          { label: "Recall, 95% interval", value: range(evidence.recall_interval), hint: "56 of 75 frauds caught" },
          { label: "Security gaps", value: missing, hint: "Of the controls we checked" },
        ]}
      />
      <Section title="Where we stand" description={standards.note}>
        <Grid
          label="Standards summary"
          columns={["Standard", "Status", "Done", "Still open"]}
          rows={standards.standards.map((item) => [
            <span key="n">
              <a href={item.url} target="_blank" rel="noreferrer" className="font-medium text-ink underline underline-offset-4">{item.id}</a>
              <span className="block text-muted">{item.topic}</span>
            </span>,
            <Status key="s" value={item.status} />,
            item.done,
            item.open,
          ])}
        />
      </Section>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList label="Standards evidence">
          <TabsTrigger value="performance">Performance report</TabsTrigger>
          <TabsTrigger value="risks">Risk register</TabsTrigger>
          <TabsTrigger value="policy">AI policy</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>
        <TabsContent value="performance"><PerformanceReport /></TabsContent>
        <TabsContent value="risks"><RiskRegister /></TabsContent>
        <TabsContent value="policy"><Policy /></TabsContent>
        <TabsContent value="security">
          <Section title="Security controls" description="A selection of ISO/IEC 27001 Annex A controls that matter most for this prototype.">
            <Grid
              label="Security controls"
              columns={["Annex A", "Topic", "Status", "Today"]}
              rows={standards.security.map((item) => [item.control, item.topic, <Status key="s" value={item.status} />, item.text])}
            />
          </Section>
        </TabsContent>
      </Tabs>
    </>
  );
}
