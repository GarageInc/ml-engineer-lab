"""Score a submission like a local public and private leaderboard."""

import argparse
import csv
from pathlib import Path

from sklearn.metrics import f1_score

ROOT = Path(__file__).resolve().parent


def read(path):
    with path.open(encoding="utf-8", newline="") as handle:
        return list(csv.DictReader(handle))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("submission", nargs="?", default=str(ROOT / "submission.csv"))
    parser.add_argument("--private", action="store_true")
    args = parser.parse_args()
    sample = read(ROOT / "data" / "sample_submission.csv")
    solution = {row["Id"]: row for row in read(ROOT / "data" / "solution.csv")}
    submission = read(Path(args.submission))
    if not submission or list(submission[0]) != ["Id", "label"]:
        raise SystemExit("submission must have columns Id,label")
    if len(submission) != len(sample):
        raise SystemExit(f"submission must have {len(sample)} rows")
    expected = {row["Id"] for row in sample}
    got = [row["Id"] for row in submission]
    if set(got) != expected or len(got) != len(set(got)):
        raise SystemExit("submission Ids must match sample_submission.csv exactly once")
    allowed = {"ham", "spam"}
    if any(row["label"] not in allowed for row in submission):
        raise SystemExit("label must be ham or spam")
    predicted = {row["Id"]: row["label"] for row in submission}
    boards = ["public"] + (["private"] if args.private else [])
    for board in boards:
        ids = [row_id for row_id, row in solution.items() if row["board"] == board]
        truth = [solution[row_id]["label"] for row_id in ids]
        guess = [predicted[row_id] for row_id in ids]
        score = f1_score(truth, guess, pos_label="spam")
        print(f"{board} spam F1 {score:.4f} on {len(ids)} rows")
    if not args.private:
        print("private score stays closed until you pass --private")


if __name__ == "__main__":
    main()
