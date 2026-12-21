"""Build a local Kaggle-style split from the SMS Spam Collection."""

import csv
import hashlib
from pathlib import Path

from sklearn.model_selection import train_test_split

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT.parent / "tune-lab" / "data" / "SMSSpamCollection"
EXPECTED = "7d039a24a6083ed9ef0f806ebad56bbb976e3aeb8de05669173bfdc4996c239d"
SEED = 42


def main():
    digest = hashlib.sha256(SOURCE.read_bytes()).hexdigest()
    if digest != EXPECTED:
        raise SystemExit("SMS file hash does not match the published copy")
    rows = []
    with SOURCE.open(encoding="utf-8") as handle:
        for index, line in enumerate(handle, start=1):
            label, text = line.rstrip("\n").split("\t", 1)
            rows.append({"Id": index, "text": text, "label": label})
    train, test = train_test_split(
        rows,
        test_size=0.2,
        random_state=SEED,
        stratify=[row["label"] for row in rows],
    )
    public, private = train_test_split(
        test,
        test_size=0.5,
        random_state=7,
        stratify=[row["label"] for row in test],
    )
    public_ids = {row["Id"] for row in public}
    data = ROOT / "data"
    data.mkdir(exist_ok=True)
    write(data / "train.csv", ["Id", "text", "label"], train)
    write(data / "test.csv", ["Id", "text"], test)
    write(
        data / "sample_submission.csv",
        ["Id", "label"],
        [{"Id": row["Id"], "label": "ham"} for row in sorted(test, key=lambda row: row["Id"])],
    )
    write(
        data / "solution.csv",
        ["Id", "label", "board"],
        [
            {
                "Id": row["Id"],
                "label": row["label"],
                "board": "public" if row["Id"] in public_ids else "private",
            }
            for row in sorted(test, key=lambda row: row["Id"])
        ],
    )
    print(f"train {len(train)} test {len(test)} public {len(public)} private {len(private)}")


def write(path, fields, rows):
    with path.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields, extrasaction="ignore")
        writer.writeheader()
        for row in sorted(rows, key=lambda item: item["Id"]):
            writer.writerow({field: row[field] for field in fields})


if __name__ == "__main__":
    main()
