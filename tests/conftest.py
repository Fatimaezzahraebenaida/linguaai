"""Isole les tests : base de données et PDF dans un dossier temporaire."""

import os
import tempfile

os.environ["LINGUAAI_DATA_DIR"] = tempfile.mkdtemp(prefix="linguaai-tests-")
