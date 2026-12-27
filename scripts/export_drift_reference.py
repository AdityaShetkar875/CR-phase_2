"""Export decile edges and counts so the dashboard can check new transactions for drift.

The output holds only aggregate counts. It contains no transaction rows.
"""

import argparse
import json
from pathlib import Path

import numpy as np
from needlecast_ml.cascade.report import CascadeReport
from needlecast_ml.data.manifest import load_frozen_ulb
from needlecast_ml.features.experiment import FEATURE_NAMES
from needlecast_ml.robustness.shift import (
    PSI_ALERT,
    population_stability,
    quantile_edges,
    time_windows,
)

SEED = 42
SCORE = "XGBoost score"


def bin_counts(reference: np.ndarray, populations: list[np.ndarray]) -> dict:
    """Bin each population by the reference deciles used for PSI."""
    edges = quantile_edges(reference)
    return {
        "edges": edges[1:-1].tolist(),
        "reference": np.histogram(reference, bins=edges)[0].tolist(),
        "examples": [np.histogram(values, bins=edges)[0].tolist() for values in populations],
    }


def export(csv_path: Path, manifest: Path, bundle_dir: Path) -> dict:
    # This needs XGBoost, which the light test environment leaves out.
    from needlecast_ml.robustness.experiment import load_snapshot

    robustness = json.loads((bundle_dir / "m10-ulb-robustness-v1.json").read_text())
    dataset, split, _ = load_frozen_ulb(csv_path, manifest)
    cascade = bundle_dir / "m07-ulb-cascade-v1" / "report.json"
    report = CascadeReport.model_validate_json(cascade.read_bytes())
    run = next(run for run in report.runs if run.seed == SEED)
    snapshot = load_snapshot(cascade, report, run)

    features = dataset.features.astype(np.float64)
    reference, test = features[split.validation], features[split.test]
    shifted = test.copy()
    v14 = FEATURE_NAMES.index("V14")
    shifted[:, v14] += 2 * reference[:, v14].std()
    windows = time_windows(dataset.timestamps[split.test])
    populations = [*(test[window] for window in windows), shifted]

    recorded = [robustness["feature_psi"][f"test-{i}"] for i in (1, 2, 3)]
    recorded.append(robustness["feature_psi"]["injected_v14"])
    for population, expected in zip(populations, recorded, strict=True):
        for i, name in enumerate(FEATURE_NAMES):
            value = population_stability(reference[:, i], population[:, i])
            if not np.isclose(value, expected[name], rtol=1e-9, atol=1e-12):
                raise ValueError(f"PSI for {name} does not match the robustness report.")

    def score(inputs: np.ndarray) -> np.ndarray:
        return snapshot.stages(inputs)[1]

    def recall(select) -> float:
        return float(np.mean([select(run) for run in robustness["runs"]]))

    inputs = {
        name: bin_counts(reference[:, i], [population[:, i] for population in populations])
        for i, name in enumerate(FEATURE_NAMES)
    }
    inputs[SCORE] = bin_counts(score(reference), [score(p) for p in populations])
    names = ["ULB test, first third", "ULB test, middle third", "ULB test, last third"]
    recalls = [
        recall(lambda r, i=i: r["windows"][i]["arms"]["selected"]["metrics"]["recall"])
        for i in range(3)
    ]
    recalls.append(recall(lambda r: r["injected_v14"]["arms"]["selected"]["metrics"]["recall"]))
    return {
        "dataset": "ULB",
        "seed": SEED,
        "classical_model_id": snapshot.config.xgboost_sha256,
        "psi_alert": PSI_ALERT,
        "reference_rows": len(reference),
        "test_recall": recall(lambda r: r["test"]["selected"]["metrics"]["recall"]),
        "examples": [
            {"name": name, "rows": len(population), "recall": value}
            for name, population, value in zip(
                [*names, "ULB test with V14 shifted"], populations, recalls, strict=True
            )
        ],
        "inputs": inputs,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("csv", type=Path)
    parser.add_argument("manifest", type=Path)
    parser.add_argument("bundle_dir", type=Path)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    result = export(args.csv, args.manifest, args.bundle_dir)
    args.output.write_text(json.dumps(result, separators=(",", ":"), allow_nan=False) + "\n")


if __name__ == "__main__":
    main()
