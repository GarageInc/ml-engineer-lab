"""Train, select, refit and evaluate a reproducible regression model."""
import argparse
import csv
import json
from pathlib import Path
import tempfile

import joblib
import numpy as np
import sklearn
from sklearn.base import clone
from sklearn.datasets import load_diabetes
from sklearn.dummy import DummyRegressor
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

SEED = 42


def write_batch(path, names, values, targets=None):
    with path.open("w", newline="", encoding="utf-8") as output:
        writer = csv.writer(output)
        writer.writerow([*names, "target"] if targets is not None else names)
        for index, row in enumerate(values):
            writer.writerow([*row, targets[index]] if targets is not None else row)


def train(destination):
    if destination.exists():
        raise SystemExit(f"{destination} already exists. Select a new --output directory.")
    data = load_diabetes(scaled=False)
    X, y = data.data, data.target
    development, test = train_test_split(
        np.arange(len(y)), test_size=0.2, random_state=SEED
    )
    training, validation = train_test_split(
        development, test_size=0.25, random_state=SEED
    )

    # The median is the best constant under absolute error.
    candidates = {
        "median": DummyRegressor(strategy="median"),
        "ridge": make_pipeline(StandardScaler(), Ridge(alpha=10.0)),
        "boosting": HistGradientBoostingRegressor(
            max_iter=100, learning_rate=0.05, max_leaf_nodes=7, random_state=SEED
        ),
    }
    validation_mae = {}
    for name, estimator in candidates.items():
        estimator.fit(X[training], y[training])
        validation_mae[name] = float(
            mean_absolute_error(y[validation], estimator.predict(X[validation]))
        )

    winner = min(validation_mae, key=validation_mae.get)
    model = clone(candidates[winner]).fit(X[development], y[development])
    baseline = clone(candidates["median"]).fit(X[development], y[development])
    test_mae = float(mean_absolute_error(y[test], model.predict(X[test])))
    baseline_mae = float(mean_absolute_error(y[test], baseline.predict(X[test])))
    report = {
        "seed": SEED,
        "rows": {"train": len(training), "validation": len(validation), "test": len(test)},
        "validation_mae": validation_mae,
        "selected_model": winner,
        "test_mae": test_mae,
        "test_baseline_mae": baseline_mae,
        "sklearn_version": sklearn.__version__,
    }
    bundle = {
        "model": model,
        "features": list(data.feature_names),
        "reference_mean": X[development].mean(axis=0),
        "reference_std": X[development].std(axis=0),
        "validation_mae": validation_mae[winner],
        "selected_model": winner,
    }

    # Publish only complete runs. Use another directory to retain a prior version.
    destination.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=destination.parent) as tmp:
        run = Path(tmp) / "run"
        run.mkdir()
        joblib.dump(bundle, run / "model.joblib")
        (run / "report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
        example = dict(zip(data.feature_names, X[test[0]]))
        (run / "request.json").write_text(json.dumps(example, indent=2), encoding="utf-8")
        write_batch(run / "replay.csv", data.feature_names, X[test], y[test])
        shifted = X[test].copy()
        shifted[:, data.feature_names.index("bmi")] += 8.0
        write_batch(run / "shifted.csv", data.feature_names, shifted)
        run.rename(destination)
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=Path("artifacts"))
    train(parser.parse_args().output)
