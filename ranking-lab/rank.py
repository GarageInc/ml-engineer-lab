"""Evaluate top-K recommendations at two global time cutoffs on MovieLens 100K."""
import argparse
import hashlib
import json
import zipfile
from collections import defaultdict
from pathlib import Path
from urllib.request import urlopen

import numpy as np
from scipy.sparse import csr_matrix

URL = "https://files.grouplens.org/datasets/movielens/ml-100k.zip"
DIGEST = "50d2a982c66986937beb9ffb3aa76efe955bf3d5c6b761f4e3a7cd717c6a3229"


def read_events(path):
    if not path.exists():
        data = urlopen(URL, timeout=45).read()
        if hashlib.sha256(data).hexdigest() != DIGEST:
            raise ValueError("Unexpected dataset checksum")
        path.write_bytes(data)
    if hashlib.sha256(path.read_bytes()).hexdigest() != DIGEST:
        raise ValueError("Unexpected dataset checksum")
    with zipfile.ZipFile(path) as archive:
        with archive.open("ml-100k/u.data") as rows:
            return np.loadtxt(rows, dtype=int)


def evaluate(past, future, k, methods):
    seen = defaultdict(set)
    for user, movie, _, _ in past:
        seen[user].add(movie)
    targets = defaultdict(set)
    for user, movie, rating, _ in future:
        if rating >= 4 and movie not in seen.get(user, set()):
            targets[user].add(movie)

    # Only titles with past interactions can be served at this cutoff.
    catalog = np.unique(past[:, 1])
    positive = past[past[:, 2] >= 4]
    matrix = csr_matrix((np.ones(len(positive)), (positive[:, 0], np.searchsorted(catalog, positive[:, 1]))),
                        shape=(int(max(past[:, 0])) + 1, len(catalog)))
    popularity = np.asarray(matrix.sum(axis=0)).ravel()
    norms = np.sqrt(np.maximum(popularity, 1))
    similarity = (matrix.T @ matrix).toarray() / (norms[:, None] * norms[None, :])
    discount = 1 / np.log2(np.arange(k) + 2)
    scores = {name: [] for name in methods}
    for user, relevant in targets.items():
        available = np.array([movie not in seen.get(user, set()) for movie in catalog])
        pool = np.flatnonzero(available)
        liked = matrix[user].indices if user < matrix.shape[0] else []
        for name in methods:
            value = similarity[liked].sum(axis=0) if name == "item_cosine" and len(liked) else popularity
            # Popularity and then movie id give deterministic tie breaks.
            top = pool[np.lexsort((catalog[pool], -popularity[pool], -value[pool]))[:k]]
            hits = np.isin(catalog[top], list(relevant))
            recall = hits.sum() / len(relevant)
            ndcg = hits @ discount[:len(top)] / discount[:min(k, len(relevant))].sum()
            scores[name].append((recall, ndcg))
    return {name: dict(zip(("recall", "ndcg"), np.mean(values, axis=0)))
            for name, values in scores.items()}, len(targets), sum(user not in seen for user in targets)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data", type=Path, default=Path("ml-100k.zip"))
    parser.add_argument("--k", type=int, choices=[5, 10, 20], default=10)
    args = parser.parse_args()
    rows = read_events(args.data)
    times = np.sort(rows[:, 3])
    first, second = times[int(.70 * len(rows))], times[int(.85 * len(rows))]
    train = rows[rows[:, 3] < first]
    val = rows[(rows[:, 3] >= first) & (rows[:, 3] < second)]
    test = rows[rows[:, 3] >= second]
    candidates = ["popular", "item_cosine"]
    val_scores, val_users, _ = evaluate(train, val, args.k, candidates)
    winner = max(candidates, key=lambda name: val_scores[name]["ndcg"])
    test_scores, test_users, cold = evaluate(np.vstack([train, val]), test, args.k,
                                            list(dict.fromkeys(["popular", winner])))
    for report in (val_scores, test_scores):
        for metrics in report.values():
            metrics.update({key: round(value, 5) for key, value in metrics.items()})
    print(json.dumps(dict(k=args.k, rows=[len(train), len(val), len(test)], validation=val_scores,
                          selected=winner, test=test_scores, validation_users=val_users,
                          test_users=test_users, cold_test_users=cold), indent=2))


if __name__ == "__main__":
    main()
