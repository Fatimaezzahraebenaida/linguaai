from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient

import server
from app.main import app, predict_for_tutor

client = TestClient(app)


@pytest.fixture
def model():
    with patch("app.main.get_model") as get_model:
        get_model.return_value.classes_ = ["en", "fr"]
        get_model.return_value.predict_proba.return_value = [[0.1, 0.9]]
        yield get_model


def test_home():
    response = client.get("/")

    assert response.status_code == 200
    assert "LinguaAI" in response.text


def test_health(model):
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "UP"


def test_prediction(model):
    response = client.post("/predict", json={"text": "Bonjour tout le monde"})

    assert response.status_code == 200
    assert response.json() == {
        "prediction": "fr",
        "language": "Français",
        "confidence": 0.9,
    }


@pytest.mark.parametrize("body", [{}, {"text": ""}, {"text": "   "}])
def test_invalid_data(body):
    assert client.post("/predict", json=body).status_code == 422


def test_metrics(model):
    client.post("/predict", json={"text": "Bonjour"})
    response = client.get("/metrics")

    assert response.status_code == 200
    assert 'lingua_predictions_total{classe="fr"}' in response.text


def test_docs():
    assert client.get("/docs").status_code == 200


def test_tutor_uses_model_when_confident(model):
    assert server.detect_language("Bonjour tout le monde") == "fr"


def test_tutor_keeps_rules_when_model_is_unsure(model):
    model.return_value.predict_proba.return_value = [[0.5, 0.5]]

    assert predict_for_tutor("hello") is None
    assert server.detect_language("What is your name?") == "en"


def test_tutor_works_without_model():
    with patch("app.main.get_model", side_effect=FileNotFoundError):
        assert server.detect_language("What is your name?") == "en"


def test_existing_api_get():
    response = client.get("/api/tutor/health")

    assert response.status_code == 200
    assert response.json()["ok"] is True


def test_existing_api_query_string():
    response = client.get("/api/certificates?studentId=unknown")

    assert response.json() == {"certificates": []}


def test_existing_api_post(model):
    response = client.post(
        "/api/tutor/exercise", json={"targetLang": "en", "userLevel": "A1"}
    )

    assert response.status_code == 200
    assert response.json()["exercise"]["answer"]


def test_unknown_api_route():
    assert client.post("/api/unknown", json={}).status_code == 404


def test_admin_can_be_disabled(monkeypatch):
    monkeypatch.setenv("LINGUAAI_ADMIN", "off")

    assert client.get("/api/admin/certificates").status_code == 403


@pytest.mark.parametrize("path", ["/server.py", "/linguaai.db", "/.env", "/js/../.env"])
def test_private_files_are_not_served(path):
    assert client.get(path).status_code == 404


def test_static_files():
    assert client.get("/js/chat.js").status_code == 200
    assert client.get("/css/main.css").status_code == 200
