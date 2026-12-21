"""Compare ways to adapt a ready text model on the SMS Spam Collection."""
import argparse
import hashlib
import json
import os
import random
from pathlib import Path

import numpy as np
import torch
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score
from sklearn.model_selection import train_test_split
from sklearn.neighbors import NearestNeighbors
from torch.utils.data import DataLoader, Dataset
from transformers import (
    AutoModelForMaskedLM,
    AutoModelForSequenceClassification,
    AutoTokenizer,
    DataCollatorForLanguageModeling,
    Trainer,
    TrainingArguments,
)

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data" / "SMSSpamCollection"
DIGEST = "7d039a24a6083ed9ef0f806ebad56bbb976e3aeb8de05669173bfdc4996c239d"
SEED = 42
TINY = "prajjwal1/bert-tiny"
MINILM = "sentence-transformers/all-MiniLM-L6-v2"
LABELS = {"ham": 0, "spam": 1}
CLASS_TEXT = {
    0: "a normal personal text message",
    1: "an unsolicited advertising or prize message",
}


def set_seed():
    random.seed(SEED)
    np.random.seed(SEED)
    torch.manual_seed(SEED)


def load_rows():
    raw = DATA.read_bytes()
    if hashlib.sha256(raw).hexdigest() != DIGEST:
        raise ValueError("Unexpected dataset checksum")
    rows = []
    for line in raw.decode("utf-8").splitlines():
        label, text = line.split("\t", 1)
        rows.append((text, LABELS[label]))
    return rows


def split_rows(rows):
    texts = [text for text, _ in rows]
    labels = [label for _, label in rows]
    train_x, rest_x, train_y, rest_y = train_test_split(
        texts, labels, test_size=0.3, random_state=SEED, stratify=labels
    )
    val_x, test_x, val_y, test_y = train_test_split(
        rest_x, rest_y, test_size=0.5, random_state=SEED, stratify=rest_y
    )
    return {
        "train": (train_x, np.array(train_y)),
        "val": (val_x, np.array(val_y)),
        "test": (test_x, np.array(test_y)),
    }


def scores(y_true, y_pred):
    return {
        "accuracy": round(float(accuracy_score(y_true, y_pred)), 4),
        "precision": round(float(precision_score(y_true, y_pred, pos_label=1, zero_division=0)), 4),
        "recall": round(float(recall_score(y_true, y_pred, pos_label=1, zero_division=0)), 4),
        "f1": round(float(f1_score(y_true, y_pred, pos_label=1, zero_division=0)), 4),
    }


def few_shot(texts, labels, per_class=16):
    chosen = []
    for label in (0, 1):
        index = np.flatnonzero(labels == label)[:per_class]
        chosen.extend(index.tolist())
    chosen = np.array(sorted(chosen))
    return [texts[i] for i in chosen], labels[chosen]


class TextSet(Dataset):
    def __init__(self, texts, labels, tokenizer, max_length=64):
        self.enc = tokenizer(
            list(texts),
            truncation=True,
            padding=True,
            max_length=max_length,
            return_tensors="pt",
        )
        self.labels = torch.tensor(labels, dtype=torch.long)

    def __len__(self):
        return len(self.labels)

    def __getitem__(self, index):
        item = {key: value[index] for key, value in self.enc.items()}
        item["labels"] = self.labels[index]
        return item


def predict_model(model, tokenizer, texts, batch=32):
    model.eval()
    preds = []
    loader = DataLoader(TextSet(texts, np.zeros(len(texts), dtype=int), tokenizer), batch_size=batch)
    with torch.no_grad():
        for batch_items in loader:
            batch_items.pop("labels")
            logits = model(**batch_items).logits
            preds.extend(logits.argmax(dim=-1).tolist())
    return np.array(preds)


def train_classifier(model, tokenizer, texts, labels, output, epochs, lr):
    args = TrainingArguments(
        output_dir=str(output),
        num_train_epochs=epochs,
        per_device_train_batch_size=32,
        learning_rate=lr,
        seed=SEED,
        logging_strategy="no",
        save_strategy="no",
        report_to=[],
        use_cpu=True,
        dataloader_pin_memory=False,
    )
    trainer = Trainer(
        model=model,
        args=args,
        train_dataset=TextSet(texts, labels, tokenizer),
    )
    trainer.train()
    return model


def continue_language(texts, output):
    tokenizer = AutoTokenizer.from_pretrained(TINY)
    model = AutoModelForMaskedLM.from_pretrained(TINY)
    encoded = tokenizer(list(texts), truncation=True, padding=True, max_length=64)
    class Corpus(Dataset):
        def __len__(self):
            return len(encoded["input_ids"])

        def __getitem__(self, index):
            return {key: torch.tensor(value[index]) for key, value in encoded.items()}

    args = TrainingArguments(
        output_dir=str(output / "mlm-run"),
        num_train_epochs=1,
        per_device_train_batch_size=32,
        learning_rate=5e-5,
        seed=SEED,
        logging_strategy="no",
        save_strategy="no",
        report_to=[],
        use_cpu=True,
        dataloader_pin_memory=False,
    )
    trainer = Trainer(
        model=model,
        args=args,
        train_dataset=Corpus(),
        data_collator=DataCollatorForLanguageModeling(tokenizer, mlm_probability=0.15),
    )
    trainer.train()
    model.save_pretrained(output / "mlm")
    tokenizer.save_pretrained(output / "mlm")
    return output / "mlm"


def run(output):
    set_seed()
    os.environ["TOKENIZERS_PARALLELISM"] = "false"
    splits = split_rows(load_rows())
    train_x, train_y = splits["train"]
    val_x, val_y = splits["val"]
    test_x, test_y = splits["test"]
    shot_x, shot_y = few_shot(train_x, train_y)
    results = []

    def add(name, val_pred, test_pred, note):
        results.append(
            {
                "method": name,
                "val": scores(val_y, val_pred),
                "test": scores(test_y, test_pred),
                "note": note,
            }
        )
        print(name, results[-1]["test"], flush=True)

    majority = int(np.bincount(train_y).argmax())
    add(
        "majority",
        np.full(len(val_y), majority),
        np.full(len(test_y), majority),
        "Always predict the more common train label.",
    )

    vectorizer = TfidfVectorizer(ngram_range=(1, 2), min_df=2)
    train_vec = vectorizer.fit_transform(train_x)
    tfidf = LogisticRegression(max_iter=1000, random_state=SEED)
    tfidf.fit(train_vec, train_y)
    add(
        "tfidf",
        tfidf.predict(vectorizer.transform(val_x)),
        tfidf.predict(vectorizer.transform(test_x)),
        "Bag of words, no pretrained language model.",
    )

    from sentence_transformers import SentenceTransformer

    encoder = SentenceTransformer(MINILM, device="cpu")
    train_emb = encoder.encode(train_x, normalize_embeddings=True, show_progress_bar=False)
    val_emb = encoder.encode(val_x, normalize_embeddings=True, show_progress_bar=False)
    test_emb = encoder.encode(test_x, normalize_embeddings=True, show_progress_bar=False)
    class_emb = encoder.encode(
        [CLASS_TEXT[0], CLASS_TEXT[1]], normalize_embeddings=True, show_progress_bar=False
    )
    add(
        "zero_shot",
        (val_emb @ class_emb.T).argmax(axis=1),
        (test_emb @ class_emb.T).argmax(axis=1),
        "Compare each message with two class descriptions. No labeled training.",
    )

    neighbors = NearestNeighbors(n_neighbors=5, metric="cosine")
    neighbors.fit(train_emb)
    def vote(query):
        index = neighbors.kneighbors(query, return_distance=False)
        return np.array([np.bincount(train_y[row], minlength=2).argmax() for row in index])

    add(
        "retrieval",
        vote(val_emb),
        vote(test_emb),
        "Five nearest labeled train messages. The encoder is not updated.",
    )

    frozen = LogisticRegression(max_iter=1000, random_state=SEED)
    frozen.fit(train_emb, train_y)
    add(
        "frozen_head",
        frozen.predict(val_emb),
        frozen.predict(test_emb),
        "MiniLM stays frozen. Only the logistic head is trained.",
    )

    shot_emb = encoder.encode(shot_x, normalize_embeddings=True, show_progress_bar=False)
    few = LogisticRegression(max_iter=1000, random_state=SEED)
    few.fit(shot_emb, shot_y)
    add(
        "few_shot_head",
        few.predict(val_emb),
        few.predict(test_emb),
        "Same frozen head, but only 32 labeled train messages.",
    )

    tokenizer = AutoTokenizer.from_pretrained(TINY)
    full = AutoModelForSequenceClassification.from_pretrained(TINY, num_labels=2)
    full = train_classifier(full, tokenizer, train_x, train_y, output / "full", epochs=3, lr=5e-4)
    add(
        "full_finetune",
        predict_model(full, tokenizer, val_x),
        predict_model(full, tokenizer, test_x),
        "Update every weight of bert-tiny on the labeled train messages.",
    )

    from peft import LoraConfig, TaskType, get_peft_model

    lora_base = AutoModelForSequenceClassification.from_pretrained(TINY, num_labels=2)
    lora = get_peft_model(
        lora_base,
        LoraConfig(
            task_type=TaskType.SEQ_CLS,
            r=8,
            lora_alpha=16,
            lora_dropout=0.05,
            target_modules=["query", "value"],
        ),
    )
    trainable = sum(p.numel() for p in lora.parameters() if p.requires_grad)
    total = sum(p.numel() for p in lora.parameters())
    lora = train_classifier(lora, tokenizer, train_x, train_y, output / "lora", epochs=3, lr=5e-4)
    add(
        "lora",
        predict_model(lora, tokenizer, val_x),
        predict_model(lora, tokenizer, test_x),
        f"Train adapters only. Trainable weights: {trainable} of {total}.",
    )

    adapted = continue_language(train_x, output)
    continued = AutoModelForSequenceClassification.from_pretrained(adapted, num_labels=2)
    continued = train_classifier(
        continued, tokenizer, train_x, train_y, output / "continued", epochs=3, lr=5e-4
    )
    add(
        "continue_then_finetune",
        predict_model(continued, tokenizer, val_x),
        predict_model(continued, tokenizer, test_x),
        "One masked-language pass on unlabeled train texts, then full fine-tuning.",
    )

    report = {
        "dataset": "SMS Spam Collection v.1",
        "rows": 5574,
        "spam": 747,
        "split": {
            "train": len(train_y),
            "val": len(val_y),
            "test": len(test_y),
            "seed": SEED,
        },
        "few_shot_labels": len(shot_y),
        "positive_class": "spam",
        "results": results,
    }
    output.mkdir(parents=True, exist_ok=True)
    (output / "report.json").write_text(json.dumps(report, indent=2) + "\n")
    print(json.dumps(report["split"]), flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, default=ROOT / "artifacts")
    args = parser.parse_args()
    run(args.output)


if __name__ == "__main__":
    main()
