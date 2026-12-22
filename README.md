# LinguaAI

Application d'apprentissage des langues avec un professeur virtuel, déployée avec une
chaîne CI/CD et MLOps. Le compte rendu du TP est dans [docs/TP.md](docs/TP.md).

## Lancer le projet

```bash
python3.11 -m venv .venv
source .venv/bin/activate          # Windows : .venv\Scripts\activate
pip install -r requirements-dev.txt
python -m app.train                # crée model.joblib
uvicorn app.main:app --port 8000
```

- Application : http://localhost:8000
- Documentation de l'API : http://localhost:8000/docs

L'ancienne commande `python server.py` fonctionne toujours, sans le modèle ni les métriques.

## Vérifier avant un commit

```bash
ruff check . --fix
black .
python -m pytest -v
```

## Organisation

| Dossier | Rôle |
|---|---|
| `app/` | API FastAPI, jeu de données et entraînement du modèle |
| `data/` | Phrases étiquetées par langue |
| `tests/` | Tests Pytest |
| `performance/` | Plan JMeter et validation des seuils |
| `monitoring/` | Prometheus, Grafana, tableau de bord et alertes |
| `.github/workflows/` | Pipeline CI/CD |
| `server.py`, `tutor_*.py`, `cert_service.py`, `js/`, `css/` | Application LinguaAI |
