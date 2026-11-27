"""Compare an inference batch with the development sample."""
import argparse
import csv
import json
from pathlib import Path

import joblib
import numpy as np
from sklearn.metrics import mean_absolute_error


def monitor(model_path, batch_path):
    bundle = joblib.load(model_path)
    features = bundle["features"]
    with batch_path.open(newline="", encoding="utf-8") as stream:
        reader = csv.DictReader(stream)
        fields = reader.fieldnames or []
        if len(fields) != len(set(fields)) or set(fields) not in (
            set(features), set(features) | {"target"}
        ):
            raise ValueError("CSV must contain all feature names and optionally target.")
        rows = list(reader)
    if not rows:
        raise ValueError("Empty batch.")
    if any(None in row or None in row.values() for row in rows):
        raise ValueError("CSV row has a different number of columns.")
    X = np.asarray([[float(row[name]) for name in features] for row in rows])
    if not np.isfinite(X).all():
        raise ValueError("Feature values must be finite numbers.")
    # All ten reference features have positive variance in this dataset.
    shift = (X.mean(axis=0) - bundle["reference_mean"]) / bundle["reference_std"]
    flagged = {name: round(float(z), 3) for name, z in zip(features, shift) if abs(z) > 0.5}
    result = {"rows": len(X), "mean_shift_over_0.5_std": flagged}
    if "target" in fields:
        actual = np.asarray([float(row["target"]) for row in rows])
        if not np.isfinite(actual).all():
            raise ValueError("Target values must be finite numbers.")
        mae = float(mean_absolute_error(actual, bundle["model"].predict(X)))
        limit = 1.25 * bundle["validation_mae"]
        result.update(mae=mae, mae_review_limit=limit, review_quality=mae > limit)
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("batch", type=Path)
    parser.add_argument("--model", type=Path, default=Path("artifacts/model.joblib"))
    args = parser.parse_args()
    try:
        print(json.dumps(monitor(args.model, args.batch), indent=2))
    except (OSError, KeyError, ValueError) as error:
        parser.exit(2, f"{error}\n")
