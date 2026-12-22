"""API FastAPI de LinguaAI : modèle ML, métriques et application (partie 3 du TP)."""

import os
from functools import lru_cache
from pathlib import Path

import joblib
from fastapi import FastAPI, HTTPException, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from prometheus_client import Counter
from prometheus_fastapi_instrumentator import Instrumentator, metrics
from pydantic import BaseModel, Field

import server
from app import legacy

BASE_DIR = Path(__file__).resolve().parent.parent
MIN_CONFIDENCE = 0.80

app = FastAPI(title="LinguaAI MLOps API")

# Intervalles fins sous 500 ms, pour que le P95 affiché dans Grafana soit précis.
LATENCY_BUCKETS = (0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1)

Instrumentator().add(metrics.default(latency_lowr_buckets=LATENCY_BUCKETS)).instrument(
    app
).expose(app)

PREDICTIONS = Counter(
    "lingua_predictions_total",
    "Number of language predictions",
    ["classe"],
)


class TextInput(BaseModel):
    text: str = Field(min_length=1, max_length=5000, pattern=r"\S")


@lru_cache
def get_model():
    return joblib.load(BASE_DIR / "model.joblib")


def classify(text: str) -> tuple[str, float]:
    """Prédit la langue d'un texte et met à jour le compteur Prometheus."""
    model = get_model()
    probabilities = [float(p) for p in model.predict_proba([text])[0]]
    confidence = max(probabilities)
    language = str(model.classes_[probabilities.index(confidence)])
    PREDICTIONS.labels(classe=language).inc()
    return language, confidence


def predict_for_tutor(text: str) -> str | None:
    """Langue utilisée par le tutor ; None laisse la place aux règles existantes."""
    try:
        language, confidence = classify(text)
    except FileNotFoundError:
        return None
    return language if confidence >= MIN_CONFIDENCE else None


server.language_predictor = predict_for_tutor


@app.get("/health")
def health():
    get_model()
    return {"status": "UP"}


@app.post("/predict")
def predict(data: TextInput):
    language, confidence = classify(data.text)
    return {
        "prediction": language,
        "language": server.SUPPORTED_LANGUAGES[language],
        "confidence": round(confidence, 4),
    }


@app.api_route("/api/{path:path}", methods=["GET", "POST"], include_in_schema=False)
async def lingua_api(path: str, request: Request):
    # L'administration n'a pas d'authentification : elle est fermée sur Azure.
    if path.startswith("admin/") and os.environ.get("LINGUAAI_ADMIN") == "off":
        raise HTTPException(status_code=403, detail="Administration disabled")
    target = f"/api/{path}"
    if request.url.query:
        target += f"?{request.url.query}"
    body = await request.body()
    return await run_in_threadpool(
        legacy.handle, request.method, target, dict(request.headers), body
    )


@app.get("/", include_in_schema=False)
def home():
    return FileResponse(BASE_DIR / "index.html")


# Seuls ces dossiers sont publics : le code Python et la base restent privés.
app.mount("/css", StaticFiles(directory=BASE_DIR / "css"), name="css")
app.mount("/js", StaticFiles(directory=BASE_DIR / "js"), name="js")
