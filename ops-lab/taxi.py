"""Forecast elapsed ride time using only fields available at pickup."""

import argparse
import csv
import gzip
import hashlib
import io
import json
import math
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo

import joblib
import numpy as np
from sklearn.base import clone
from sklearn.dummy import DummyRegressor
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.feature_extraction import DictVectorizer
from sklearn.metrics import mean_absolute_error
from sklearn.pipeline import make_pipeline

ROOT = Path(__file__).resolve().parent
DIGEST = "08d6d71784dbaa2651fee37fc03389754194c05d72d2d19cbc2c799dea6ac09d"
LOCAL = ZoneInfo("America/New_York")
START = datetime(2019, 3, 1, tzinfo=LOCAL)
VALID = datetime(2019, 3, 20, tzinfo=LOCAL)
TEST = datetime(2019, 3, 26, tzinfo=LOCAL)
END = datetime(2019, 4, 1, tzinfo=LOCAL)
ARTIFACTS = ROOT / "artifacts"


def features(pickup, zone, color):
    """One feature contract for historical rows and live requests."""
    hour = pickup.hour + pickup.minute / 60
    return {
        "hour_sin": math.sin(2 * math.pi * hour / 24),
        "hour_cos": math.cos(2 * math.pi * hour / 24),
        "weekday": str(pickup.weekday()),
        "pickup_zone": zone or "unknown",
        "taxi_color": color,
    }


def read_trips():
    raw = gzip.decompress((ROOT / "data/taxis.csv.gz").read_bytes())
    if hashlib.sha256(raw).hexdigest() != DIGEST:
        raise ValueError("CSV checksum mismatch")
    trips = []
    for row in csv.DictReader(io.StringIO(raw.decode())):
        start = datetime.fromisoformat(row["pickup"]).replace(tzinfo=LOCAL)
        end = datetime.fromisoformat(row["dropoff"]).replace(tzinfo=LOCAL)
        duration = (end.timestamp() - start.timestamp()) / 60
        if START <= start < END and duration > 0:
            trips.append((start, end, features(start, row["pickup_zone"], row["color"]), duration))
    return sorted(trips, key=lambda trip: trip[0])


def window(trips, lower, upper):
    # At the start of the next window, only completed labels exist.
    return [row for row in trips if lower <= row[0] < upper and row[1] < upper]


def unpack(rows):
    return [r[2] for r in rows], np.array([r[3] for r in rows])


def models():
    return {
        "median": make_pipeline(DictVectorizer(), DummyRegressor(strategy="median")),
        "boosting": make_pipeline(
            DictVectorizer(),
            GradientBoostingRegressor(loss="absolute_error", max_depth=2, n_estimators=100,
                                      learning_rate=0.06, random_state=42),
        ),
    }


def evaluate(model, rows):
    x, y = unpack(rows)
    pred = model.predict(x)
    error = np.abs(y - pred)
    return {"n": len(rows), "mae_min": round(float(error.mean()), 3),
            "p90_abs_error_min": round(float(np.percentile(error, 90)), 3)}


def train():
    trips = read_trips()
    train_rows = window(trips, START, VALID)
    val_rows = window(trips, VALID, TEST)
    test_rows = window(trips, TEST, END)
    x, y = unpack(train_rows)
    candidates = models()
    validation = {}
    scores = {}
    val_x, val_y = unpack(val_rows)
    for name, method in candidates.items():
        method.fit(x, y)
        scores[name] = mean_absolute_error(val_y, method.predict(val_x))
        validation[name] = evaluate(method, val_rows)
    winner = min(scores, key=scores.get)
    final_x, final_y = unpack(window(trips, START, TEST))
    final_models = {name: clone(method).fit(final_x, final_y) for name, method in candidates.items()}
    test_result = {name: evaluate(method, test_rows) for name, method in final_models.items()}
    report = {"train_n": len(train_rows), "refit_n": len(final_y), "validation": validation,
              "selected": winner, "test": test_result}
    # The history ends at TEST. Store training categories for detecting new input values.
    bundle = {"model": final_models[winner], "name": winner,
              "training_zones": {row["pickup_zone"] for row in final_x}}
    ARTIFACTS.mkdir(exist_ok=True)
    joblib.dump(bundle, ARTIFACTS / "taxi.joblib")
    (ARTIFACTS / "metrics.json").write_text(json.dumps(report, indent=2))
    print(json.dumps(report, indent=2))


def monitor():
    bundle = joblib.load(ARTIFACTS / "taxi.joblib")
    held_out = window(read_trips(), TEST, END)
    report = {}
    for day in sorted({row[0].date() for row in held_out}):
        daily = [row for row in held_out if row[0].date() == day]
        report[str(day)] = {
            **evaluate(bundle["model"], daily),
            "new_pickup_zone_rate": round(sum(
                r[2]["pickup_zone"] not in bundle["training_zones"] for r in daily
            ) / len(daily), 4),
        }
    print(json.dumps(report, indent=2))
    for period, rows in {
        "night_00_06": [r for r in held_out if r[0].hour < 6],
        "day_06_24": [r for r in held_out if r[0].hour >= 6],
    }.items():
        print(period, evaluate(bundle["model"], rows))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="action", required=True)
    sub.add_parser("train")
    sub.add_parser("monitor")
    request = sub.add_parser("predict")
    request.add_argument("--pickup", required=True, type=datetime.fromisoformat,
                         help="Local pickup time in New York or ISO timestamp with UTC offset")
    request.add_argument("--zone", required=True)
    request.add_argument("--color", choices=["yellow", "green"], required=True)
    args = parser.parse_args()
    if args.action == "train":
        train()
    elif not (ARTIFACTS / "taxi.joblib").exists():
        parser.error("First run: python taxi.py train")
    elif args.action == "monitor":
        monitor()
    else:
        bundle = joblib.load(ARTIFACTS / "taxi.joblib")
        pickup = args.pickup.astimezone(LOCAL) if args.pickup.tzinfo else args.pickup.replace(tzinfo=LOCAL)
        row = features(pickup, args.zone, args.color)
        estimate = float(bundle["model"].predict([row])[0])
        print(json.dumps({"estimated_minutes": round(estimate, 2), "model": bundle["name"]}))


if __name__ == "__main__":
    main()
