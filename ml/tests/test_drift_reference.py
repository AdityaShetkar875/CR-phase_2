"""Check the aggregate counts exported for the dashboard drift check."""

import importlib.util
from pathlib import Path

import numpy as np
from needlecast_ml.robustness.shift import population_stability

SCRIPT = Path(__file__).resolve().parents[2] / "scripts/export_drift_reference.py"
spec = importlib.util.spec_from_file_location("export_drift_reference", SCRIPT)
drift = importlib.util.module_from_spec(spec)
spec.loader.exec_module(drift)


def test_exported_counts_reproduce_psi():
    rng = np.random.default_rng(1)
    reference, current = rng.normal(size=5000), rng.normal(0.5, size=700)
    result = drift.bin_counts(reference, [current])
    assert len(result["edges"]) == 9
    assert (sum(result["reference"]), sum(result["examples"][0])) == (5000, 700)
    p, q = (np.array(counts) + 0.5 for counts in (result["reference"], result["examples"][0]))
    p, q = p / p.sum(), q / q.sum()
    assert np.isclose(np.sum((q - p) * np.log(q / p)), population_stability(reference, current))
