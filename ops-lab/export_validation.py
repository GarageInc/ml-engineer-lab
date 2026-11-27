"""Export held-out predictions for the browser threshold experiment."""
import json
import sys

from taxi import START, VALID, TEST, models, read_trips, unpack, window


def main():
    trips = read_trips()
    train_x, train_y = unpack(window(trips, START, VALID))
    val_x, val_y = unpack(window(trips, VALID, TEST))
    model = models()["boosting"].fit(train_x, train_y)
    records = [[round(float(pred), 4), int(actual > 20)]
               for pred, actual in zip(model.predict(val_x), val_y)]
    json.dump(records, sys.stdout, separators=(",", ":"))


if __name__ == "__main__":
    main()
