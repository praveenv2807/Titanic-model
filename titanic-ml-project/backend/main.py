from pathlib import Path
import joblib
import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent.parent
model = joblib.load(BASE_DIR / "models" / "titanic_model.pkl")

app = FastAPI(title="Titanic Survival Predictor")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)

class Passenger(BaseModel):
    pclass: int = Field(ge=1, le=3)
    sex: str
    age: float | None = Field(default=None, ge=0, le=120)
    fare: float = Field(ge=0)

@app.get("/")
def home():
    return {"message": "Titanic API is running"}

@app.post("/predict")
def predict(p: Passenger):
    sex = p.sex.strip().lower()

    if sex not in ["male", "female"]:
        return {"error": "Sex must be male or female"}

    data = pd.DataFrame([{
        "Pclass": p.pclass,
        "Sex": sex,
        "Age": p.age,
        "Fare": p.fare
    }])

    result = int(model.predict(data)[0])
    probabilities = model.predict_proba(data)[0]

    return {
        "prediction": result,
        "survival_status": "Survived" if result == 1 else "Did not survive",
        "survival_probability": round(float(probabilities[1]) * 100, 2),
        "non_survival_probability": round(float(probabilities[0]) * 100, 2)
    }