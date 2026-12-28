"""Export the measured results that the Standards page and its PDF report.

It adds what the saved reports leave out: confidence intervals and significance tests between
XGBoost and the cascade on the held-out ULB test. No transaction values are saved.
"""

import argparse
import json
from pathlib import Path

import numpy as np
from needlecast_ml.cascade.report import CascadeReport
from needlecast_ml.data.manifest import load_frozen_ulb
from needlecast_ml.evaluation.metrics import decision_metrics
from scipy.stats import binomtest, ttest_rel
from sklearn.metrics import average_precision_score, roc_auc_score

SEED = 42
RESAMPLES = 1000


def describe(labels: np.ndarray, scores: np.ndarray, flags: np.ndarray) -> dict:
    result = decision_metrics(labels, scores, flags)
    tp, fp = result["true_positives"], result["false_positives"]
    fn, tn = result["false_negatives"], result["true_negatives"]
    return {
        "tp": tp,
        "fp": fp,
        "fn": fn,
        "tn": tn,
        "average_precision": result["average_precision"],
        "roc_auc": float(roc_auc_score(labels, scores)),
        "precision": tp / (tp + fp),
        "recall": tp / (tp + fn),
        "specificity": tn / (tn + fp),
        "f1": result["f1"],
        "f2": 5 * tp / (5 * tp + 4 * fn + fp),
        "mcc": result["mcc"],
        "accuracy": (tp + tn) / len(labels),
    }


def wilson(hits: int, total: int) -> list[float]:
    interval = binomtest(hits, total).proportion_ci(0.95, method="wilson")
    return [float(interval.low), float(interval.high)]


def bootstrap(labels: np.ndarray, classical: np.ndarray, cascade: np.ndarray) -> list[float]:
    """Resample test transactions, so the interval reflects the small number of frauds."""
    rng = np.random.default_rng(SEED)
    fraud, genuine = np.flatnonzero(labels == 1), np.flatnonzero(labels == 0)
    gaps = []
    for _ in range(RESAMPLES):
        rows = np.concatenate([rng.choice(fraud, len(fraud)), rng.choice(genuine, len(genuine))])
        gaps.append(
            average_precision_score(labels[rows], cascade[rows])
            - average_precision_score(labels[rows], classical[rows])
        )
    return [float(value) for value in np.quantile(gaps, [0.025, 0.975])]


def export(csv_path: Path, manifest: Path, cascade_path: Path) -> dict:
    # This needs XGBoost, which the light test environment leaves out.
    from needlecast_ml.robustness.experiment import load_snapshot

    dataset, split, _ = load_frozen_ulb(csv_path, manifest)
    report = CascadeReport.model_validate_json(cascade_path.read_bytes())
    features, labels = dataset.features[split.test], dataset.labels[split.test]
    runs, latency = [], []
    for run in report.runs:
        snapshot = load_snapshot(cascade_path, report, run)
        _, classical, combined = snapshot.stages(features)
        final, flags = snapshot.selected.apply(classical, combined)
        baseline, alone = snapshot.baseline.apply(classical, combined)
        options = {item.validation.routing_budget: item.test for item in run.options}
        saved = {"xgboost": options[0], "cascade": options[run.selected_budget]}
        measured = {
            "xgboost": describe(labels, baseline, alone),
            "cascade": describe(labels, final, flags),
        }
        for name, reference in saved.items():
            if (
                measured[name]["tp"] != reference.true_positives
                or measured[name]["fp"] != reference.false_positives
                or not np.isclose(measured[name]["average_precision"], reference.average_precision)
            ):
                raise ValueError(f"Seed {run.seed} {name} does not match the saved report.")
        right, right_alone = flags == (labels == 1), alone == (labels == 1)
        only_cascade = int((right & ~right_alone).sum())
        only_xgboost = int((~right & right_alone).sum())
        changed = only_cascade + only_xgboost
        runs.append(
            {
                "seed": run.seed,
                **measured,
                "mcnemar": {
                    "only_cascade_right": only_cascade,
                    "only_xgboost_right": only_xgboost,
                    "p": float(binomtest(only_cascade, changed).pvalue) if changed else 1.0,
                },
            }
        )
        latency.append(run.latency["selected_stream"])
        if run.seed == SEED:
            interval = bootstrap(labels, baseline, final)
    demo = next(run for run in runs if run["seed"] == SEED)
    pairs = [[run[name]["average_precision"] for run in runs] for name in ("cascade", "xgboost")]
    metrics = list(demo["xgboost"])
    return {
        "test_transactions": len(labels),
        "test_fraud": int(labels.sum()),
        "seed": SEED,
        "runs": runs,
        "mean": {
            name: {key: float(np.mean([run[name][key] for run in runs])) for key in metrics}
            for name in ("xgboost", "cascade")
        },
        "recall_interval": wilson(demo["cascade"]["tp"], int(labels.sum())),
        "precision_interval": {
            name: wilson(demo[name]["tp"], demo[name]["tp"] + demo[name]["fp"])
            for name in ("xgboost", "cascade")
        },
        "average_precision_gap": {
            "seed_42": demo["cascade"]["average_precision"] - demo["xgboost"]["average_precision"],
            "interval": interval,
            "resamples": RESAMPLES,
            "mean": float(np.mean(np.subtract(*pairs))),
            "paired_t_p": float(ttest_rel(*pairs).pvalue),
        },
        "latency_ms": {
            name: float(np.mean([getattr(row, name) for row in latency]))
            for name in ("p50_ms", "p95_ms", "p99_ms")
        },
        "software": report.versions,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("csv", type=Path)
    parser.add_argument("manifest", type=Path)
    parser.add_argument("cascade", type=Path, help="M07 report.json")
    parser.add_argument(
        "--output", type=Path, default=Path("frontend/src/content/standards-evidence.json")
    )
    args = parser.parse_args()
    result = export(args.csv, args.manifest, args.cascade)
    args.output.write_text(json.dumps(result, indent=1, allow_nan=False) + "\n")


if __name__ == "__main__":
    main()
