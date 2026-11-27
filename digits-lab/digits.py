"""Train a digit classifier or try it on a hand-drawn 8 by 8 grid."""
import argparse
import json
from pathlib import Path
import tempfile

import joblib
import numpy as np
from sklearn.base import clone
from sklearn.datasets import load_digits
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix, f1_score
from sklearn.model_selection import train_test_split
from sklearn.svm import SVC

SEED = 42
PIXEL_MAX = 16
CLASSES = list(range(10))


def macro_f1(labels, predictions):
    return float(f1_score(labels, predictions, labels=CLASSES, average="macro", zero_division=0))


def render_pixels(pixels):
    # Display the original 17 gray levels with ten printable characters.
    palette = " .:-=+*#%@"
    return "\n".join("".join(palette[round(value * 9)] for value in row) for row in pixels)


def train(output):
    if output.exists():
        raise ValueError(f"{output} already exists. Use --output to select a new directory.")
    digits = load_digits()
    # The fixed intensity scale is known before training, including for a new image.
    X, y = digits.data / PIXEL_MAX, digits.target
    development, test = train_test_split(
        np.arange(len(y)), test_size=0.2, stratify=y, random_state=SEED
    )
    training, validation = train_test_split(
        development, test_size=0.25, stratify=y[development], random_state=SEED
    )
    candidates = {
        "baseline": DummyClassifier(strategy="most_frequent"),
        "logistic": LogisticRegression(max_iter=600),
        "rbf_svm": SVC(C=10, kernel="rbf", gamma="scale"),
    }
    validation_scores = {}
    for name, estimator in candidates.items():
        estimator.fit(X[training], y[training])
        validation_scores[name] = macro_f1(y[validation], estimator.predict(X[validation]))

    selected = max(validation_scores, key=validation_scores.get)
    model = clone(candidates[selected]).fit(X[development], y[development])
    baseline = clone(candidates["baseline"]).fit(X[development], y[development])
    predictions = model.predict(X[test])
    errors = []
    panels = []
    for index, predicted in zip(test, predictions):
        if predicted != y[index]:
            errors.append({"index": int(index), "actual": int(y[index]), "predicted": int(predicted)})
            panels.append(f"index={index}, actual={y[index]}, predicted={predicted}\n"
                          + render_pixels(X[index].reshape(8, 8)))
    # Ten correct examples (one per class) and every mistake form a teaching set.
    examples = []
    for label in CLASSES:
        positions = np.flatnonzero((y[test] == label) & (predictions == label))
        if positions.size:
            examples.append(int(positions[0]))
    examples.extend(np.flatnonzero(y[test] != predictions).tolist())
    cases = [
        {"index": int(test[pos]), "pixels": digits.data[test[pos]].astype(int).tolist(),
         "actual": int(y[test[pos]]), "predicted": int(predictions[pos])}
        for pos in examples
    ]
    report = {
        "seed": SEED,
        "rows": {"train": len(training), "validation": len(validation), "test": len(test)},
        "validation_macro_f1": validation_scores,
        "selected_model": selected,
        "test_macro_f1": macro_f1(y[test], predictions),
        "test_baseline_macro_f1": macro_f1(y[test], baseline.predict(X[test])),
        "test_correct": int(np.sum(y[test] == predictions)),
        "confusion_matrix": confusion_matrix(y[test], predictions, labels=CLASSES).tolist(),
        "errors": errors,
    }
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output.parent) as tmp:
        run = Path(tmp) / "run"
        run.mkdir()
        joblib.dump(model, run / "model.joblib")
        (run / "report.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
        (run / "digit-cases.json").write_text(json.dumps(cases, separators=(",", ":")) + "\n", encoding="utf-8")
        (run / "errors.txt").write_text("\n\n".join(panels) + "\n", encoding="utf-8")
        run.rename(output)
    print(json.dumps({k: v for k, v in report.items() if k != "confusion_matrix"}, indent=2))


def predict(model_path, drawing, shift_right):
    # A dot is background, a hash is a full-intensity stroke.
    rows = drawing.read_text(encoding="utf-8").splitlines()
    if len(rows) != 8 or any(len(row) != 8 or set(row) - {".", "#"} for row in rows):
        raise ValueError("Expected eight rows of eight characters using . and #.")
    image = np.array([[char == "#" for char in row] for row in rows], dtype=float)
    moved = np.zeros_like(image)
    moved[:, shift_right:] = image[:, :8 - shift_right]
    if not moved.any():
        raise ValueError("The drawing has no visible strokes.")
    model = joblib.load(model_path)
    print(render_pixels(moved))
    print(f"prediction={int(model.predict(moved.reshape(1, 64))[0])}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    training = commands.add_parser("train")
    training.add_argument("--output", type=Path, default=Path("artifacts"))
    prediction = commands.add_parser("predict")
    prediction.add_argument("drawing", type=Path)
    prediction.add_argument("--model", type=Path, default=Path("artifacts/model.joblib"))
    prediction.add_argument("--shift-right", type=int, choices=range(8), default=0)
    args = parser.parse_args()
    try:
        if args.command == "train":
            train(args.output)
        else:
            predict(args.model, args.drawing, args.shift_right)
    except (OSError, ValueError) as error:
        parser.exit(2, f"{error}\n")


if __name__ == "__main__":
    main()
