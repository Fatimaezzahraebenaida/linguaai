"""Construit data/languages.csv : des phrases étiquetées par langue.

Sources : le corpus parallèle du dossier data/ et les textes pédagogiques du tutor.
Commande : python -m app.dataset
"""

import csv
import re
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
DATASET = DATA_DIR / "languages.csv"
PARALLEL = DATA_DIR / "parallel_sentences.txt"
PARALLEL_ORDER = ("fr", "en", "es", "it", "pt", "ar")


def _texts(value):
    """Parcourt une structure imbriquée et renvoie toutes ses chaînes."""
    if isinstance(value, str):
        yield value
    elif isinstance(value, dict):
        for item in value.values():
            yield from _texts(item)
    elif isinstance(value, (list, tuple)):
        for item in value:
            yield from _texts(item)


def collect() -> list[tuple[str, str]]:
    """Renvoie les couples (phrase, langue), sans doublon."""
    from tutor_knowledge import CORRECTION_RULES
    from tutor_pedagogy import (
        INITIATION_GREETINGS,
        READING_PASSAGES,
        ROLEPLAY_OPENERS,
    )

    raw = []
    for line in PARALLEL.read_text(encoding="utf-8").splitlines():
        if line and not line.startswith("#"):
            raw += zip(line.split(" | "), PARALLEL_ORDER, strict=True)
    for lang, rules in CORRECTION_RULES.items():
        raw += [(rule[5], lang) for rule in rules]
    for table in (READING_PASSAGES, INITIATION_GREETINGS, ROLEPLAY_OPENERS):
        for lang in PARALLEL_ORDER:
            for text in _texts(table.get(lang, {})):
                raw += [(part, lang) for part in re.split(r"(?<=[.!?؟])\s+", text)]

    rows = {}
    for text, lang in raw:
        text = " ".join(text.split())
        if len(text.split()) >= 2 and "_" not in text:
            rows.setdefault(text.lower(), (text, lang))
    return sorted(rows.values(), key=lambda row: (row[1], row[0]))


def build() -> int:
    """Écrit le fichier CSV et renvoie le nombre de phrases."""
    rows = collect()
    with DATASET.open("w", encoding="utf-8", newline="") as file:
        writer = csv.writer(file, lineterminator="\n")
        writer.writerow(["text", "language"])
        writer.writerows(rows)
    return len(rows)


def load() -> tuple[list[str], list[str]]:
    """Charge les phrases et leurs langues."""
    with DATASET.open(encoding="utf-8", newline="") as file:
        rows = list(csv.DictReader(file))
    return [row["text"] for row in rows], [row["language"] for row in rows]


if __name__ == "__main__":
    print("Sentences:", build())
