"""Export real results for the landing page, so its cards and drawings show measured values.

The payments come from the held-out ULB test. Only the amount, scores, reasons, and outcome are
saved. The V1-V28 values are not. The drawings of the stream and the CSV use the synthetic demo rows.
"""

import argparse
import json
from pathlib import Path

import numpy as np
from needlecast_ml.cascade.report import CascadeReport
from needlecast_ml.data.manifest import load_frozen_ulb
from needlecast_ml.features.experiment import FEATURE_NAMES
from record_demo_stream import call

SEED = 42
CONTENT = Path("frontend/src/content")
# Positions in the time-ordered test, counted from 1. They cover both routes and both kinds of error.
PAYMENTS = {
    "caught": 19829,
    "ordinary": 2,
    "certain": 35480,
    "false_alert": 49893,
    "missed": 5414,
}
STREAM = range(3, 8)


def export(csv_path: Path, manifest: Path, bundle_dir: Path, api: str) -> dict:
    # This needs XGBoost, which the light test environment leaves out.
    from needlecast_ml.robustness.experiment import load_snapshot

    dataset, split, _ = load_frozen_ulb(csv_path, manifest)
    cascade = bundle_dir / "m07-ulb-cascade-v1" / "report.json"
    report = CascadeReport.model_validate_json(cascade.read_bytes())
    snapshot = load_snapshot(cascade, report, next(r for r in report.runs if r.seed == SEED))
    features, labels = dataset.features[split.test], dataset.labels[split.test]
    _, classical, combined = snapshot.stages(features)
    final, flagged = snapshot.selected.apply(classical, combined)
    routed = np.isfinite(combined)
    low, high = snapshot.selected.band

    run = call(f"{api}/api/runs/active")
    payments = {}
    for name, number in PAYMENTS.items():
        row = features[number - 1]
        result = call(
            f"{api}/api/score",
            {
                "feature_schema_id": run["feature_schema_id"],
                "transaction": dict(zip(FEATURE_NAMES, map(float, row), strict=True)),
                "mode": "live",
                "explain": True,
            },
        )
        if not np.isclose(result["final_score"], final[number - 1], atol=1e-6) or (
            result["decision"] == "review"
        ) != bool(flagged[number - 1]):
            raise ValueError(f"The live score of test payment {number} does not match the test.")
        amount = round(float(row[FEATURE_NAMES.index("Amount")]), 2)
        item = {"ref": f"Transaction {number}", "amount": amount, "result": result}
        verdict = call(f"{api}/api/assistant/verdicts", {"items": [item]})["verdicts"][0]
        payments[name] = {
            "number": number,
            "amount": amount,
            "fraud": bool(labels[number - 1]),
            "classical": result["classical"]["score"],
            "quantum": result["quantum"]["score"] if result["quantum"] else None,
            "final": result["final_score"],
            "threshold": result["threshold"],
            "decision": result["decision"],
            "classical_decision": result["classical_decision"],
            "route": result["route"],
            "reasons": [
                [item["feature"], item["margin_contribution"]]
                for item in result["evidence"]["shap"]
            ],
            "verdict": {"action": verdict["action"], "next_step": verdict["next_step"]},
        }

    recording = json.loads((CONTENT / "stream-recording.json").read_text())["entries"]
    curves = json.loads((CONTENT / "review-curves-ulb.json").read_text())
    curve = next(r for r in curves["runs"] if r["seed"] == SEED)["hybrid"]
    psi = json.loads((bundle_dir / "m10-ulb-robustness-v1.json").read_text())["feature_psi"]
    shifted = sorted(psi["injected_v14"].items(), key=lambda item: -item[1])[:8]
    return {
        "run_id": run["run_id"],
        "seed": SEED,
        "payments": payments,
        "band": {
            "low": low,
            "high": high,
            "below": int((~routed & (classical < low)).sum()),
            "inside": int(routed.sum()),
            "above": int((~routed & (classical > high)).sum()),
        },
        "stream": [
            {
                "number": n,
                "amount": recording[n - 1]["transaction"]["Amount"],
                "final": recording[n - 1]["result"]["final_score"],
                "decision": recording[n - 1]["result"]["decision"],
                "route": recording[n - 1]["result"]["route"],
            }
            for n in STREAM
        ],
        "csv": [
            [entry["transaction"][name] for name in ("V1", "V2", "V28", "Amount")]
            for entry in recording[:4]
        ],
        "budget": {
            "frauds": curves["test_fraud"],
            "reviews": curve["frozen_reviews"],
            "caught": curve["frozen_caught"],
            "points": [
                [budget, caught]
                for budget, caught in zip(curves["budgets"], curve["caught"], strict=True)
                if budget % 8 == 0
            ],
        },
        "drift": shifted,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("csv", type=Path)
    parser.add_argument("manifest", type=Path)
    parser.add_argument("bundle_dir", type=Path)
    parser.add_argument("--api", default="http://127.0.0.1:8000")
    parser.add_argument("--output", type=Path, default=CONTENT / "landing-evidence.json")
    args = parser.parse_args()
    result = export(args.csv, args.manifest, args.bundle_dir, args.api)
    args.output.write_text(json.dumps(result, separators=(",", ":"), allow_nan=False) + "\n")


if __name__ == "__main__":
    main()
