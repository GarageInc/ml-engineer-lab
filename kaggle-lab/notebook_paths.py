"""Show where a Kaggle notebook should read inputs and write the submission."""

from pathlib import Path

local = Path(__file__).resolve().parent / "data"
kaggle = Path("/kaggle/input")
root = kaggle if kaggle.exists() else local
print("input", root)
if root == kaggle:
    for path in sorted(kaggle.rglob("*.csv")):
        print(path)
print("write submission to", Path("/kaggle/working/submission.csv") if kaggle.exists() else Path("submission.csv"))
