from collections import Counter

from app import dataset


def test_dataset_is_up_to_date(tmp_path, monkeypatch):
    committed = dataset.DATASET.read_text(encoding="utf-8")
    monkeypatch.setattr(dataset, "DATASET", tmp_path / "languages.csv")

    assert dataset.build() > 800
    assert dataset.DATASET.read_text(encoding="utf-8") == committed


def test_every_language_is_represented():
    texts, languages = dataset.load()
    counts = Counter(languages)

    assert len(texts) == len(languages)
    assert set(counts) == {"fr", "en", "es", "it", "pt", "ar"}
    assert min(counts.values()) > 100
