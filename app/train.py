"""Entraîne, compare et valide les modèles de détection de langue (partie 2 du TP)."""

import joblib
import mlflow
import mlflow.sklearn
from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline

from app.dataset import load

F1_THRESHOLD = 0.90
MODEL_PATH = "model.joblib"


def get_models():
    return {
        "LogisticRegression": LogisticRegression(max_iter=1000, C=20),
        "RandomForest": RandomForestClassifier(n_estimators=100, random_state=42),
    }


def build_pipeline(classifier):
    """Texte → n-grammes de caractères → classifieur."""
    vectorizer = TfidfVectorizer(analyzer="char_wb", ngram_range=(1, 4), min_df=2)
    return make_pipeline(vectorizer, classifier)


def train():
    X, y = load()

    # 60 % entraînement, 20 % validation (choix du modèle), 20 % test (jamais utilisé
    # pour choisir), comme le recommande le TP pour un projet réel.
    X_dev, X_test, y_dev, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    X_train, X_val, y_train, y_val = train_test_split(
        X_dev, y_dev, test_size=0.25, random_state=42, stratify=y_dev
    )

    mlflow.set_tracking_uri("sqlite:///mlflow.db")
    mlflow.set_experiment("LinguaAI-MLOps")

    best_score = -1
    best_model = None
    best_name = None

    for name, classifier in get_models().items():
        with mlflow.start_run(run_name=name):
            model = build_pipeline(classifier)
            cv_f1 = cross_val_score(
                model, X_train, y_train, cv=5, scoring="f1_macro"
            ).mean()
            model.fit(X_train, y_train)
            predictions = model.predict(X_val)

            accuracy = accuracy_score(y_val, predictions)
            f1 = f1_score(y_val, predictions, average="macro")

            mlflow.log_param("model_type", name)
            mlflow.log_param("sentences", len(X))
            mlflow.log_params(classifier.get_params())
            mlflow.log_metric("accuracy", accuracy)
            mlflow.log_metric("f1_macro", f1)
            mlflow.log_metric("cv_f1_macro", cv_f1)
            mlflow.sklearn.log_model(
                model, name="model", serialization_format="cloudpickle"
            )

            print(f"{name}: accuracy={accuracy:.4f} f1={f1:.4f} cv_f1={cv_f1:.4f}")

            if f1 > best_score:
                best_score = f1
                best_model = model
                best_name = name

    test_f1 = f1_score(y_test, best_model.predict(X_test), average="macro")
    with mlflow.start_run(run_name="SelectedModel"):
        mlflow.log_param("model_type", best_name)
        mlflow.log_metric("f1_macro", best_score)
        mlflow.log_metric("test_f1_macro", test_f1)

    print("Best model:", best_name)
    print("F1-score:", best_score)
    print("Test F1-score:", test_f1)

    if min(best_score, test_f1) < F1_THRESHOLD:
        raise ValueError("Model validation failed")

    joblib.dump(best_model, MODEL_PATH)


if __name__ == "__main__":
    train()
