"""Train on train.csv and write submission.csv. Do not read solution.csv."""

import csv
from pathlib import Path

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"


def read(name):
    with (DATA / name).open(encoding="utf-8", newline="") as handle:
        return list(csv.DictReader(handle))


def main():
    train = read("train.csv")
    test = read("test.csv")
    fit, valid = train_test_split(
        train,
        test_size=0.2,
        random_state=42,
        stratify=[row["label"] for row in train],
    )
    majority = max(("ham", "spam"), key=lambda label: sum(row["label"] == label for row in fit))
    majority_f1 = f1_score(
        [row["label"] for row in valid],
        [majority] * len(valid),
        pos_label="spam",
    )
    model = make_pipeline(
        TfidfVectorizer(ngram_range=(1, 2), min_df=2),
        LogisticRegression(max_iter=1000, random_state=42),
    )
    model.fit([row["text"] for row in fit], [row["label"] for row in fit])
    model_f1 = f1_score(
        [row["label"] for row in valid],
        model.predict([row["text"] for row in valid]),
        pos_label="spam",
    )
    chosen = "tfidf" if model_f1 >= majority_f1 else "majority"
    ordered = sorted(test, key=lambda item: int(item["Id"]))
    if chosen == "tfidf":
        model.fit([row["text"] for row in train], [row["label"] for row in train])
        labels = model.predict([row["text"] for row in ordered])
    else:
        labels = [majority] * len(ordered)
    out = ROOT / "submission.csv"
    with out.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=["Id", "label"])
        writer.writeheader()
        for row, label in zip(ordered, labels):
            writer.writerow({"Id": row["Id"], "label": label})
    print(f"validation spam F1 majority {majority_f1:.4f} tfidf {model_f1:.4f}")
    print(f"chosen {chosen}")
    print(f"wrote {out}")


if __name__ == "__main__":
    main()
