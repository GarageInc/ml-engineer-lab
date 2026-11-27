"""Serve a local model trained with train.py."""
import hashlib
import os
from pathlib import Path

from fastapi import FastAPI, HTTPException
import joblib
import numpy as np
from pydantic import BaseModel, ConfigDict, FiniteFloat


class Features(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    age: FiniteFloat
    sex: FiniteFloat
    bmi: FiniteFloat
    bp: FiniteFloat
    s1: FiniteFloat
    s2: FiniteFloat
    s3: FiniteFloat
    s4: FiniteFloat
    s5: FiniteFloat
    s6: FiniteFloat


model_path = Path(os.environ.get("MODEL_PATH", "artifacts/model.joblib"))
if not model_path.is_file():
    raise RuntimeError(f"Missing {model_path}. Run python train.py first.")
bundle = joblib.load(model_path)
version = hashlib.sha256(model_path.read_bytes()).hexdigest()[:12]
if set(Features.model_fields) != set(bundle["features"]):
    raise RuntimeError("The model schema does not match this API.")

app = FastAPI(title="ML Lab regression")


@app.get("/health")
def health():
    return {"status": "ready", "model": bundle["selected_model"], "version": version}


@app.post("/predict")
def predict(request: Features):
    # JSON keys can arrive in any order. Use the training contract.
    values = request.model_dump()
    row = np.array([[values[name] for name in bundle["features"]]])
    try:
        with np.errstate(over="raise", invalid="raise"):
            prediction = float(bundle["model"].predict(row)[0])
    except (ValueError, FloatingPointError) as error:
        raise HTTPException(422, "Feature magnitude exceeds the model range.") from error
    if not np.isfinite(prediction):
        raise HTTPException(422, "Feature magnitude exceeds the model range.")
    return {"prediction": prediction, "version": version}
