"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableScroll } from "@/components/ui/table";
import type { ScoringEvent } from "@/lib/activity";
import { activityDrift, driftReference, exampleDrift, minDriftRows } from "@/lib/drift";
import { count, percent } from "@/lib/format";

const shown = 8;

/** Compare recent inputs and scores with the data used to set the model's thresholds. */
export function DriftMonitor({ events, recorded }: { events: ScoringEvent[]; recorded: boolean }) {
  const [choice, setChoice] = useState("activity");
  const example = choice === "activity" ? undefined : driftReference.examples[Number(choice)];
  const drift = example ? exampleDrift(Number(choice)) : activityDrift(events);
  const ready = drift.rows >= minDriftRows;
  const changed = drift.drifted.length;

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Data drift</CardTitle>
          <CardDescription className="mt-1">
            Checks whether transactions still look like the {count.format(driftReference.reference_rows)} ULB validation rows used to set the thresholds.
          </CardDescription>
        </div>
        {ready && <Badge tone={changed ? "danger" : "ok"}>{changed ? "Drift warning" : "No drift warning"}</Badge>}
      </CardHeader>
      <label className="mb-4 block max-w-sm">
        Compare
        <select value={choice} onChange={(event) => setChoice(event.target.value)}>
          <option value="activity">{recorded ? "Recorded replay" : "Live scoring"} in this browser</option>
          {driftReference.examples.map(({ name }, index) => <option key={name} value={index}>{name}</option>)}
        </select>
      </label>
      {!ready ? (
        <p className="muted m-0 text-sm" role="status">
          {count.format(drift.rows)} of {minDriftRows} different transactions collected. Score more, or choose a ULB example above.
        </p>
      ) : (
        <>
          <p className="mt-0 mb-3 text-sm" role="status">
            {changed
              ? `${changed} of ${drift.scores.length} checks changed more than expected across ${count.format(drift.rows)} transactions. Find out why before trusting new scores.`
              : `None of the ${drift.scores.length} checks changed more than expected across ${count.format(drift.rows)} transactions.`}
          </p>
          <TableScroll label="Inputs with the largest change">
            <Table>
              <TableHeader>
                <TableRow>{["Input", "Change (PSI)", "Status"].map((head) => <TableHead key={head}>{head}</TableHead>)}</TableRow>
              </TableHeader>
              <TableBody>
                {drift.scores.slice(0, shown).map(({ name, psi, drifted }) => (
                  <TableRow key={name}>
                    <TableCell>{name}</TableCell>
                    <TableCell className="font-mono">{psi.toFixed(3)}</TableCell>
                    <TableCell><Badge tone={drifted ? "danger" : "ok"}>{drifted ? "Changed" : "Within limit"}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableScroll>
          <p className="muted mt-3 mb-0 text-xs">
            Showing the {shown} largest changes. The warning limit is {drift.limit.toFixed(2)} for this many transactions.
            {drift.limit > driftReference.psi_alert && ` It falls to ${driftReference.psi_alert.toFixed(2)} with more data, because small samples vary by chance.`}
          </p>
          {example ? (
            <p className="mt-3 mb-0 text-sm">
              Fraud recall here was {percent.format(example.recall)}, compared with {percent.format(driftReference.test_recall)} on the full ULB test.
              {!changed && example.recall < driftReference.test_recall - 0.05 && " Recall fell without a drift warning, so checking confirmed fraud outcomes is still necessary."}
            </p>
          ) : changed > 0 && (
            <p className="mt-3 mb-0 text-sm">The demo transactions are synthetic and include many suspicious patterns, so a warning is expected for them.</p>
          )}
        </>
      )}
      <p className="muted mt-3 mb-0 text-xs">Drift shows that the data changed. It does not prove that the model is wrong.</p>
    </Card>
  );
}
