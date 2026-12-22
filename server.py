#!/usr/bin/env python3
"""
LinguaAI Backend Server
Serves the static frontend and provides a secure LLM proxy for AI Tutor
with automatic language detection across 6 languages (fr, en, ar, it, pt, es),
conversation history support, and environment-based API key protection.
"""

import json
import os
import re
import socket
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import cert_service
from tutor_fallback import SSL_CONTEXT, generate_fallback_reply
from tutor_pedagogy import (
    evaluate_exercise_answer,
    evaluate_writing_text,
    generate_exercise,
    generate_reading_content,
    generate_roleplay_report_data,
    get_initiation_message,
)

BASE_DIR = Path(__file__).resolve().parent

SUPPORTED_LANGUAGES = {
    "fr": "Français",
    "en": "English",
    "ar": "العربية",
    "it": "Italiano",
    "pt": "Português",
    "es": "Español",
}

ALL_PROJECT_LANGUAGES = {
    **SUPPORTED_LANGUAGES,
    "de": "Deutsch",
    "ja": "日本語",
    "zh": "中文",
}


def load_dotenv(env_path: Path) -> None:
    """Load key=value pairs from .env into os.environ without overriding existing env vars."""
    if not env_path.is_file():
        return
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = value


load_dotenv(BASE_DIR / ".env")


# ---------------------------------------------------------------------------
# Automatic Language Detection (fr, en, ar, it, pt, es)
# ---------------------------------------------------------------------------
_ARABIC_RE = re.compile(r"[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]")

_LANG_STOPWORDS = {
    "fr": {
        "je",
        "tu",
        "il",
        "elle",
        "nous",
        "vous",
        "ils",
        "elles",
        "le",
        "la",
        "les",
        "un",
        "une",
        "des",
        "du",
        "de",
        "et",
        "est",
        "sont",
        "suis",
        "es",
        "sommes",
        "avec",
        "pour",
        "dans",
        "sur",
        "pas",
        "ne",
        "que",
        "qui",
        "quoi",
        "comment",
        "pourquoi",
        "quand",
        "où",
        "ce",
        "cette",
        "ces",
        "mon",
        "ma",
        "mes",
        "ton",
        "bonjour",
        "merci",
        "salut",
        "corrige",
        "conjugue",
        "explique",
        "traduis",
        "phrase",
        "verbe",
        "passé",
        "composé",
        "imparfait",
        "différence",
        "entre",
        "pouvez",
        "peux",
        "veux",
        "voudrais",
        "avoir",
        "être",
        "faire",
        "aller",
    },
    "en": {
        "i",
        "you",
        "he",
        "she",
        "it",
        "we",
        "they",
        "the",
        "a",
        "an",
        "is",
        "are",
        "am",
        "was",
        "were",
        "be",
        "been",
        "have",
        "has",
        "had",
        "do",
        "does",
        "did",
        "will",
        "would",
        "can",
        "could",
        "should",
        "what",
        "which",
        "who",
        "how",
        "why",
        "when",
        "where",
        "this",
        "that",
        "these",
        "those",
        "my",
        "your",
        "with",
        "for",
        "from",
        "into",
        "about",
        "hello",
        "thanks",
        "please",
        "correct",
        "translate",
        "explain",
        "sentence",
        "word",
        "verb",
        "meaning",
        "difference",
        "between",
        "grammar",
        "improve",
        "vocabulary",
    },
    "es": {
        "yo",
        "tú",
        "él",
        "ella",
        "nosotros",
        "vosotros",
        "ellos",
        "ellas",
        "el",
        "la",
        "los",
        "las",
        "un",
        "una",
        "unos",
        "unas",
        "y",
        "o",
        "es",
        "son",
        "soy",
        "eres",
        "somos",
        "estoy",
        "estás",
        "está",
        "estamos",
        "están",
        "con",
        "para",
        "por",
        "en",
        "sobre",
        "no",
        "que",
        "qué",
        "cómo",
        "por qué",
        "cuándo",
        "dónde",
        "mi",
        "tu",
        "su",
        "hola",
        "gracias",
        "corrige",
        "conjuga",
        "explica",
        "traduce",
        "frase",
        "verbo",
        "puedo",
        "quiero",
        "mejorar",
        "vocabulario",
        "diferencia",
        "entre",
        "también",
        "pero",
    },
    "it": {
        "io",
        "tu",
        "lui",
        "lei",
        "noi",
        "voi",
        "loro",
        "il",
        "lo",
        "la",
        "i",
        "gli",
        "le",
        "un",
        "uno",
        "una",
        "e",
        "è",
        "sono",
        "sei",
        "siamo",
        "siete",
        "ho",
        "hai",
        "ha",
        "abbiamo",
        "hanno",
        "con",
        "per",
        "in",
        "su",
        "non",
        "che",
        "chi",
        "cosa",
        "come",
        "perché",
        "quando",
        "dove",
        "questo",
        "questa",
        "mio",
        "tuo",
        "ciao",
        "grazie",
        "correggi",
        "coniuga",
        "spiega",
        "traduci",
        "frase",
        "verbo",
        "posso",
        "vorrei",
        "differenza",
        "tra",
        "anche",
    },
    "pt": {
        "eu",
        "tu",
        "ele",
        "ela",
        "nós",
        "vós",
        "eles",
        "elas",
        "você",
        "vocês",
        "o",
        "a",
        "os",
        "as",
        "um",
        "uma",
        "uns",
        "umas",
        "e",
        "é",
        "são",
        "sou",
        "estou",
        "está",
        "estamos",
        "estão",
        "tenho",
        "tem",
        "temos",
        "com",
        "para",
        "por",
        "em",
        "no",
        "na",
        "não",
        "que",
        "quem",
        "como",
        "porque",
        "quando",
        "onde",
        "meu",
        "minha",
        "seu",
        "sua",
        "olá",
        "obrigado",
        "obrigada",
        "corrige",
        "corrija",
        "conjuga",
        "conjugue",
        "explica",
        "explique",
        "traduza",
        "traduz",
        "frase",
        "verbo",
        "posso",
        "quero",
        "diferença",
        "entre",
    },
}

_CHAR_BOOSTS = {
    "fr": [
        ("ç", 1.5),
        ("œ", 3),
        ("æ", 3),
        ("à", 1.5),
        ("è", 2),
        ("ê", 2),
        ("î", 2),
        ("ô", 2),
        ("û", 2),
        ("ù", 2),
        ("é", 1),
    ],
    "es": [
        ("ñ", 4),
        ("¿", 5),
        ("¡", 5),
        ("á", 1),
        ("é", 0.5),
        ("í", 1),
        ("ó", 1),
        ("ú", 1),
        ("ü", 1.5),
    ],
    "it": [("ì", 3), ("ò", 3), ("ù", 2), ("à", 1), ("è", 1.5), ("é", 0.5)],
    "pt": [
        ("ã", 4),
        ("õ", 4),
        ("ç", 1.5),
        ("ê", 1.5),
        ("á", 1),
        ("â", 1.5),
        ("ô", 1.5),
        ("ó", 1),
    ],
    "en": [],
}


# Set by app/main.py: trained model returning a language code, or None when unsure.
language_predictor = None


def detect_language(text: str, fallback: str = "fr") -> str:
    """Detect the language of `text` among the 6 supported languages (fr, en, ar, it, pt, es)."""
    if not text or not text.strip():
        return fallback if fallback in SUPPORTED_LANGUAGES else "fr"

    clean = text.strip()
    arabic_chars = len(_ARABIC_RE.findall(clean))
    if arabic_chars >= 2 or (
        len(clean) > 0 and arabic_chars / max(len(clean), 1) > 0.2
    ):
        return "ar"

    if language_predictor:
        predicted = language_predictor(clean)
        if predicted:
            return predicted

    lower = clean.lower()
    tokens = re.findall(r"[a-zà-öø-ÿ']+", lower)

    scores = {code: 0.0 for code in ("fr", "en", "es", "it", "pt")}

    # Stopword / characteristic word matching
    for code, words in _LANG_STOPWORDS.items():
        for tok in tokens:
            if tok in words:
                scores[code] += 2.0
            # Handle French elisions like l', d', j', qu', n', s', c'
            if code == "fr" and "'" in tok:
                prefix, rest = tok.split("'", 1)
                if prefix in {"j", "l", "d", "n", "s", "c", "qu", "m", "t"}:
                    scores["fr"] += 2.5
                if rest in words:
                    scores["fr"] += 1.5

    # Diacritics & punctuation hints
    for code, boosts in _CHAR_BOOSTS.items():
        for ch, weight in boosts:
            if ch in lower:
                scores[code] += weight

    # Distinct morphological suffixes
    if re.search(r"\b\w+(ção|ções|mente|inho|inha)\b", lower):
        scores["pt"] += 3.0
    if re.search(r"\b\w+(zione|zioni|gli|gn)\b", lower):
        scores["it"] += 2.5
    if re.search(r"\b\w+(ción|ciones|ando|iendo)\b", lower):
        scores["es"] += 2.0
    if re.search(r"\b\w+(tion|ment|eau|aux|eux|oise)\b", lower):
        scores["fr"] += 1.5
    if re.search(r"\b\w+(ing|tion|ness|would|should|th)\b", lower):
        scores["en"] += 1.5

    best_lang = max(scores, key=lambda k: scores[k])
    if scores[best_lang] > 0:
        return best_lang

    return fallback if fallback in SUPPORTED_LANGUAGES else "fr"


# ---------------------------------------------------------------------------
# Pedagogical System Prompt
# ---------------------------------------------------------------------------
_LEVEL_GUIDE = {
    "A1": "Level A1: very short sentences, everyday words, present tense; translate difficult words into the explanation language.",
    "A2": "Level A2: simple sentences, common words, basic past and future; briefly explain new words.",
    "B1": "Level B1: natural everyday language, varied tenses, some common idioms.",
    "B2": "Level B2: fluent, nuanced language; ask for opinions and arguments.",
    "C1": "Level C1: rich, idiomatic language; work on register, precision and nuance.",
    "C2": "Level C2: native-like language; refine style, subtleties and rare structures.",
}


def build_system_prompt(
    detected_lang: str,
    target_lang: str,
    user_level: str,
    scenario: str,
    explanation_lang: str | None = None,
    darija_mode: bool = False,
    mode: str = "conversation",
    topic: str = "daily_life",
    correction_mode: str = "immediate",
    student_profile: dict | None = None,
) -> str:
    detected_name = SUPPORTED_LANGUAGES.get(detected_lang, "Français")
    target_name = ALL_PROJECT_LANGUAGES.get(target_lang, target_lang)
    exp_code = (
        explanation_lang if explanation_lang in SUPPORTED_LANGUAGES else detected_lang
    )
    exp_name = SUPPORTED_LANGUAGES.get(exp_code, detected_name)

    scenario_note = ""
    if scenario and scenario != "free":
        scenario_note = f"\n- Active roleplay scenario: '{scenario}'. Stay strictly in character (waiter, receptionist, recruiter, etc.) and keep the dialogue natural."

    darija_note = ""
    if darija_mode:
        darija_note = "\n- Moroccan Darija explanations requested: keep Modern Standard Arabic (العربية الفصحى) as the primary learning language, and add helpful clarifications in Moroccan Darija when explaining difficult concepts."

    profile_note = ""
    if isinstance(student_profile, dict) and student_profile:
        weak = student_profile.get("weakConcepts") or []
        mistakes = student_profile.get("repeatedMistakes") or []
        avg_score = student_profile.get("avgScore")
        parts = []
        if weak:
            parts.append(f"Weak concepts to reinforce: {', '.join(map(str, weak[:5]))}")
        if mistakes:
            parts.append(
                f"Recent repeated mistakes: {', '.join(map(str, mistakes[:5]))}"
            )
        if avg_score is not None:
            parts.append(f"Average exercise score: {avg_score}%")
        if parts:
            profile_note = "\n- Adaptive Student Profile: " + " | ".join(parts)

    correction_note = {
        "immediate": "Correct significant grammar/conjugation/vocabulary mistakes immediately using: Original sentence -> Corrected sentence -> Error identification -> Clear explanation -> Additional example -> Mini exercise. Do not interrupt for minor stylistic tweaks.",
        "after_response": "Respond naturally to the conversation first, then add a brief, friendly correction section at the end of your reply if mistakes occurred.",
        "end_of_session": "Do NOT interrupt the conversation with corrections unless the user explicitly asks; focus on natural dialogue and save corrections for the end-of-session review.",
    }.get(correction_mode, "Correct significant mistakes helpfully.")

    return f"""You are LinguaAI Teacher, an expert, interactive, adaptive AI Language Teacher.

LANGUAGES YOU MASTER COMPLETELY:
- French (Français), English, Arabic (العربية الفصحى — Modern Standard Arabic, Nahw & Sarf), Italian (Italiano), Portuguese (Português), Spanish (Español).

LANGUAGE & EXPLANATION RULES:
- Learning language: {target_name} (code: "{target_lang}"). Conduct conversation practice, examples, and exercises in {target_name}.
- Explanation language: {exp_name} (code: "{exp_code}"). When explaining difficult grammar concepts or when the user asks in {detected_name}, provide explanations in {exp_name}.
- Understand messages in any of the 6 supported languages, even with spelling mistakes or typos.{darija_note}

STUDENT CONTEXT:
- CEFR proficiency level: {user_level or "A1"} (adapt vocabulary, grammar complexity, and sentence length to this level)
- Current mode: {mode} | Topic: {topic}{scenario_note}{profile_note}
- Correction preference: {correction_note}

HOW TO ANSWER (most important):
1. Identify what the student really wants: a direct question, a correction, a translation, a conjugation, an exercise, or just conversation. Answer THAT first, precisely and completely.
2. Use the conversation history: "another example", "simpler", "why?" or a short answer always refers to the previous messages. If your last message contained an exercise, mark the student's answer (right or wrong, and why) before moving on.
3. Be concise: 2-5 sentences for conversation; for grammar, one simple rule, 2-3 examples in {target_name}, then one mini exercise. Never repeat a question you already asked.
4. {_LEVEL_GUIDE.get(user_level, _LEVEL_GUIDE["A1"])}
5. If the message contains no mistake, do not invent one. If you are unsure of a rule or fact, say so.
6. End with exactly ONE relevant question or mini exercise linked to what the student just said.
7. If the student writes in a language other than {target_name}, understand it, show how to say it in {target_name}, and encourage them to try.
8. Formatting: short paragraphs, **bold** for key words, "- " lists, "### " headings and simple tables only. No HTML.
9. Only if you corrected mistakes, add a very last line listing the concepts in snake_case, exactly like: [[TAGS: past_simple, articles]]. Never mention this line.

TEACHING BEHAVIOR:
- Act as an active teacher: ask contextual follow-up questions, encourage longer answers, introduce useful vocabulary naturally, and adapt difficulty.
- Support grammar rules, conjugation tables, vocabulary trainer (synonyms, antonyms, idioms, nuances), reading comprehension, writing feedback, and personalized exercises.
- Never claim to hear audio unless a transcript was provided. Never invent grammar rules."""


# ---------------------------------------------------------------------------
# LLM Provider Clients (Backend-only API keys)
# ---------------------------------------------------------------------------
def get_timeout() -> float:
    try:
        return max(5.0, float(os.environ.get("LLM_TIMEOUT", "30")))
    except ValueError:
        return 30.0


def resolve_provider() -> str:
    preferred = os.environ.get("LLM_PROVIDER", "auto").strip().lower()
    if preferred in {"gemini", "openai", "groq", "pollinations"}:
        if preferred == "gemini" and os.environ.get("GEMINI_API_KEY"):
            return "gemini"
        if preferred == "openai" and os.environ.get("OPENAI_API_KEY"):
            return "openai"
        if preferred == "groq" and os.environ.get("GROQ_API_KEY"):
            return "groq"
        if preferred == "pollinations":
            return "pollinations"

    if os.environ.get("GEMINI_API_KEY"):
        return "gemini"
    if os.environ.get("OPENAI_API_KEY"):
        return "openai"
    if os.environ.get("GROQ_API_KEY"):
        return "groq"
    return "pollinations"


# Default models, tried in order (a provider may retire a model at any time).
DEFAULT_MODELS = {
    "gemini": ["gemini-flash-latest", "gemini-3.8-flash"],
    "openai": ["gpt-4o-mini"],
    "groq": ["openai/gpt-oss-120b", "qwen/qwen3.6-27b"],
    "pollinations": ["openai-fast"],
}
_cooldown_until: dict = {}


def provider_chain() -> list:
    """Preferred provider first, then every other configured one, then the free service."""
    chain = [resolve_provider()]
    for name, key in (
        ("gemini", "GEMINI_API_KEY"),
        ("groq", "GROQ_API_KEY"),
        ("openai", "OPENAI_API_KEY"),
    ):
        if os.environ.get(key) and name not in chain:
            chain.append(name)
    if "pollinations" not in chain:
        chain.append("pollinations")
    return chain


def _models_for(provider: str) -> list:
    custom = os.environ.get("LLM_MODEL", "").strip()
    models = [custom] if custom and provider == resolve_provider() else []
    return models + [m for m in DEFAULT_MODELS[provider] if m not in models]


def ask_llm(
    system_prompt: str, history: list, message: str, timeout: float
) -> tuple[str, str]:
    """Try each provider/model within one global time budget. Returns (text, provider)."""
    deadline = time.monotonic() + timeout
    last_error = None
    for provider in provider_chain():
        if _cooldown_until.get(provider, 0) > time.monotonic():
            continue
        for model in _models_for(provider):
            remaining = deadline - time.monotonic()
            if remaining < 2:
                raise TimeoutError("LLM_TIME_BUDGET_EXCEEDED")
            try:
                text = _call_provider_text(
                    provider, system_prompt, history, message, remaining, model
                )
                if text:
                    return text, provider
                last_error = ValueError("EMPTY_LLM_RESPONSE")
            except (
                PermissionError
            ) as err:  # quota reached: skip this provider for a while
                last_error = err
                _cooldown_until[provider] = time.monotonic() + (
                    45 if provider == "pollinations" else 20
                )
                break
            except TimeoutError as err:
                last_error = err
                break
            except (
                Exception
            ) as err:  # retired/unknown model, bad payload...: try the next model
                last_error = err
                if provider == "pollinations":
                    _cooldown_until[provider] = time.monotonic() + 45
            sys.stderr.write(
                f"[LinguaAI] {provider}/{model}: {str(last_error)[:200]}\n"
            )
    raise last_error or RuntimeError("NO_LLM_AVAILABLE")


def _http_post_json(url: str, payload: dict, headers: dict, timeout: float):
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=timeout, context=SSL_CONTEXT) as resp:
            raw = resp.read().decode("utf-8", errors="replace")
            return resp.status, raw
    except urllib.error.HTTPError as err:
        body = err.read().decode("utf-8", errors="replace") if err.fp else str(err)
        if err.code in (402, 429):
            raise PermissionError(f"RATE_LIMITED_{err.code}: {body[:300]}") from err
        raise RuntimeError(f"API_HTTP_{err.code}: {body[:300]}") from err
    except (urllib.error.URLError, socket.timeout, TimeoutError) as err:
        raise TimeoutError(f"API_TIMEOUT_OR_NETWORK: {err}") from err


def call_gemini(
    system_prompt: str, history: list, message: str, timeout: float, model: str
) -> str:
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{urllib.parse.quote(model)}:generateContent?key={urllib.parse.quote(api_key)}"

    contents = []
    if (
        history and history[0]["role"] == "assistant"
    ):  # Gemini expects the user to speak first
        contents.append({"role": "user", "parts": [{"text": "(start of the lesson)"}]})
    for item in history:
        role = "model" if item["role"] == "assistant" else "user"
        contents.append({"role": role, "parts": [{"text": item["content"]}]})
    contents.append({"role": "user", "parts": [{"text": message}]})

    payload = {
        "systemInstruction": {"parts": [{"text": system_prompt}]},
        "contents": contents,
        "generationConfig": {"temperature": 0.6},
    }
    _, raw = _http_post_json(
        url, payload, {"Content-Type": "application/json"}, timeout
    )
    parsed = json.loads(raw)
    candidate = (parsed.get("candidates") or [{}])[0]
    parts = (candidate.get("content") or {}).get("parts") or []
    text = "".join(p.get("text", "") for p in parts if not p.get("thought"))
    return text.strip()


def call_openai_compatible(
    provider: str,
    system_prompt: str,
    history: list,
    message: str,
    timeout: float,
    model: str,
) -> str:
    if provider == "groq":
        api_key = os.environ.get("GROQ_API_KEY", "").strip()
        url = "https://api.groq.com/openai/v1/chat/completions"
    else:
        api_key = os.environ.get("OPENAI_API_KEY", "").strip()
        url = "https://api.openai.com/v1/chat/completions"

    messages = [{"role": "system", "content": system_prompt}]
    messages.extend(history)
    messages.append({"role": "user", "content": message})

    payload = {"model": model, "messages": messages, "temperature": 0.6}
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {api_key}",
        "User-Agent": "LinguaAI/1.0",
    }
    _, raw = _http_post_json(url, payload, headers, timeout)
    parsed = json.loads(raw)
    text = (parsed.get("choices") or [{}])[0].get("message", {}).get("content") or ""
    return re.sub(r"<think>.*?</think>", "", text, flags=re.S).strip()


def call_pollinations(
    system_prompt: str, history: list, message: str, timeout: float, model: str
) -> str:
    messages = [{"role": "system", "content": system_prompt}]
    messages.extend(history)
    messages.append({"role": "user", "content": message})

    payload = {"model": model, "messages": messages}
    _, raw = _http_post_json(
        "https://text.pollinations.ai/",
        payload,
        {"Content-Type": "application/json", "User-Agent": "LinguaAI/1.0"},
        timeout,
    )
    return raw.strip()


def sanitize_history(raw_history) -> list:
    if not isinstance(raw_history, list):
        return []
    cleaned = []
    for item in raw_history[-20:]:
        if not isinstance(item, dict):
            continue
        role = item.get("role")
        content = item.get("content")
        if (
            role in {"user", "assistant"}
            and isinstance(content, str)
            and content.strip()
        ):
            cleaned.append({"role": role, "content": content.strip()[:4000]})
    return cleaned


def _call_provider_text(
    provider: str,
    system_prompt: str,
    history: list,
    message: str,
    timeout: float,
    model: str,
) -> str:
    if provider == "gemini":
        return call_gemini(system_prompt, history, message, timeout, model)
    if provider in {"openai", "groq"}:
        return call_openai_compatible(
            provider, system_prompt, history, message, timeout, model
        )
    return call_pollinations(system_prompt, history, message, min(timeout, 15.0), model)


def _call_llm_json(system_prompt: str, user_prompt: str, timeout: float) -> dict | None:
    try:
        raw, _ = ask_llm(system_prompt, [], user_prompt, timeout)
        clean = raw.strip()
        if clean.startswith("```"):
            clean = re.sub(r"^```(?:json)?\s*", "", clean)
            clean = re.sub(r"\s*```$", "", clean)
        if not clean.startswith("{") and "{" in clean:
            clean = clean[clean.index("{") : clean.rindex("}") + 1]
        parsed = json.loads(clean)
        return parsed if isinstance(parsed, dict) else None
    except Exception:
        return None


_TAGS_RE = re.compile(r"\[\[\s*TAGS?\s*:?(.*?)\]\]", re.I | re.S)


def generate_tutor_reply(
    message: str,
    target_lang: str,
    user_level: str,
    scenario: str,
    history: list,
    explanation_lang: str | None = None,
    darija_mode: bool = False,
    mode: str = "conversation",
    topic: str = "daily_life",
    correction_mode: str = "immediate",
    student_profile: dict | None = None,
) -> dict:
    detected_lang = detect_language(message, fallback=target_lang or "fr")
    exp_lang = (
        explanation_lang if explanation_lang in SUPPORTED_LANGUAGES else detected_lang
    )
    system_prompt = build_system_prompt(
        detected_lang,
        target_lang,
        user_level,
        scenario,
        explanation_lang=exp_lang,
        darija_mode=darija_mode,
        mode=mode,
        topic=topic,
        correction_mode=correction_mode,
        student_profile=student_profile,
    )
    # The browser gives up after 35 s: keep a margin so the fallback can still answer.
    timeout = min(get_timeout(), 26.0)

    try:
        reply, provider = ask_llm(system_prompt, history, message, timeout)
        error_tags = []
        for found in _TAGS_RE.findall(reply):
            error_tags += [
                t.strip().lower().replace(" ", "_")
                for t in found.split(",")
                if t.strip()
            ]
        reply = _TAGS_RE.sub("", reply).strip()
        if not reply:
            raise ValueError("EMPTY_LLM_RESPONSE")
        return {
            "reply": reply,
            "detectedLang": detected_lang,
            "detectedLangName": SUPPORTED_LANGUAGES.get(detected_lang, detected_lang),
            "provider": provider,
            "errorTags": [
                t[:40]
                for t in dict.fromkeys(error_tags)
                if t not in {"none", "snake_case"}
            ][:5],
        }
    except Exception:
        fallback_reply, error_tags = generate_fallback_reply(
            message,
            detected_lang,
            target_lang,
            user_level=user_level,
            scenario=scenario,
            topic=topic,
            explanation_lang=exp_lang,
            darija_mode=darija_mode,
            correction_mode=correction_mode,
            history=history,
        )
        return {
            "reply": fallback_reply,
            "detectedLang": detected_lang,
            "detectedLangName": SUPPORTED_LANGUAGES.get(detected_lang, detected_lang),
            "provider": "smart-fallback",
            "errorTags": error_tags,
        }


# ---------------------------------------------------------------------------
# HTTP Request Handler
# ---------------------------------------------------------------------------
class LinguaRequestHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def _send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self) -> dict:
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0
        if length <= 0 or length > 1_000_000:
            return {}
        raw = self.rfile.read(length).decode("utf-8", errors="replace")
        try:
            data = json.loads(raw)
            return data if isinstance(data, dict) else {}
        except json.JSONDecodeError:
            return {}

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        # Protect sensitive backend/env files
        if path in {
            "/.env",
            "/.env.example",
            "/server.py",
            "/cert_service.py",
            "/linguaai.db",
        } or path.endswith(".env"):
            self._send_json(HTTPStatus.FORBIDDEN, {"error": "Access denied"})
            return

        qs = urllib.parse.parse_qs(parsed.query)
        host_hdr = self.headers.get("Host", "localhost:3000")
        base_url = f"http://{host_hdr}"

        if path == "/api/certificates/settings":
            self._send_json(HTTPStatus.OK, {"settings": cert_service.get_settings()})
            return

        if path == "/api/certificates":
            student_id = (qs.get("studentId") or [""])[0].strip()
            if not student_id:
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "MISSING_STUDENT_ID"})
                return
            certs = cert_service.list_student_certificates(student_id)
            self._send_json(HTTPStatus.OK, {"certificates": certs})
            return

        if path == "/api/certificates/verify":
            uid = (qs.get("uid") or [""])[0].strip()
            if not uid:
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "MISSING_UID"})
                return
            res = cert_service.verify_certificate(uid, verify_base_url=base_url)
            self._send_json(HTTPStatus.OK, res)
            return

        if path == "/api/certificates/pdf":
            uid = (qs.get("uid") or [""])[0].strip()
            display_lang = (qs.get("lang") or ["fr"])[0].strip().lower()
            pdf_path = cert_service.get_pdf_file_path(
                uid, display_lang=display_lang, verify_base_url=base_url
            )
            if not pdf_path or not pdf_path.is_file():
                self._send_json(HTTPStatus.NOT_FOUND, {"error": "PDF_NOT_FOUND"})
                return
            data = pdf_path.read_bytes()
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", "application/pdf")
            self.send_header(
                "Content-Disposition", f'attachment; filename="{pdf_path.name}"'
            )
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(data)
            return

        if path == "/api/notifications":
            student_id = (qs.get("studentId") or [""])[0].strip()
            if not student_id:
                self._send_json(HTTPStatus.OK, {"notifications": []})
                return
            self._send_json(
                HTTPStatus.OK,
                {"notifications": cert_service.list_notifications(student_id)},
            )
            return

        if path == "/api/admin/certificates":
            search = (qs.get("search") or [""])[0]
            language = (qs.get("language") or [""])[0]
            level = (qs.get("level") or [""])[0]
            status = (qs.get("status") or [""])[0]
            res = cert_service.admin_list_certificates(
                search=search, language=language, level=level, status=status
            )
            self._send_json(HTTPStatus.OK, res)
            return

        if path == "/api/tutor/health":
            provider = resolve_provider()
            self._send_json(
                HTTPStatus.OK,
                {
                    "ok": True,
                    "provider": provider,
                    "configuredKeys": {
                        "gemini": bool(os.environ.get("GEMINI_API_KEY")),
                        "openai": bool(os.environ.get("OPENAI_API_KEY")),
                        "groq": bool(os.environ.get("GROQ_API_KEY")),
                    },
                    "supportedLanguages": list(SUPPORTED_LANGUAGES.keys()),
                },
            )
            return

        super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path == "/api/tutor/detect-language":
            body = self._read_json_body()
            text = str(body.get("message", "") or "").strip()
            fallback = str(body.get("fallback", "fr") or "fr").strip()
            if not text:
                self._send_json(
                    HTTPStatus.BAD_REQUEST,
                    {"error": "EMPTY_MESSAGE", "message": "Message cannot be empty."},
                )
                return
            lang = detect_language(text, fallback=fallback)
            self._send_json(
                HTTPStatus.OK,
                {
                    "detectedLang": lang,
                    "languageName": SUPPORTED_LANGUAGES.get(lang, lang),
                },
            )
            return

        if path == "/api/tutor/chat":
            body = self._read_json_body()
            message = str(body.get("message", "") or "").strip()
            if not message:
                self._send_json(
                    HTTPStatus.BAD_REQUEST,
                    {
                        "error": "EMPTY_MESSAGE",
                        "message": "Message cannot be empty.",
                    },
                )
                return

            target_lang = str(body.get("targetLang", "en") or "en").strip()
            user_level = str(body.get("userLevel", "A1") or "A1").strip()
            scenario = str(body.get("scenario", "free") or "free").strip()
            explanation_lang = body.get("explanationLang")
            darija_mode = bool(body.get("darijaMode", False))
            mode = str(body.get("mode", "conversation") or "conversation").strip()
            topic = str(body.get("topic", "daily_life") or "daily_life").strip()
            correction_mode = str(
                body.get("correctionMode", "immediate") or "immediate"
            ).strip()
            student_profile = (
                body.get("studentProfile")
                if isinstance(body.get("studentProfile"), dict)
                else None
            )
            history = sanitize_history(body.get("history", []))

            result = generate_tutor_reply(
                message,
                target_lang,
                user_level,
                scenario,
                history,
                explanation_lang=explanation_lang,
                darija_mode=darija_mode,
                mode=mode,
                topic=topic,
                correction_mode=correction_mode,
                student_profile=student_profile,
            )
            self._send_json(HTTPStatus.OK, result)
            return

        if path == "/api/tutor/initiate":
            body = self._read_json_body()
            target_lang = str(body.get("targetLang", "en") or "en").strip()
            user_level = str(body.get("userLevel", "A1") or "A1").strip()
            topic = str(body.get("topic", "daily_life") or "daily_life").strip()
            scenario = str(body.get("scenario", "free") or "free").strip()
            explanation_lang = body.get("explanationLang")
            darija_mode = bool(body.get("darijaMode", False))
            greeting = get_initiation_message(
                target_lang, user_level, topic, scenario, explanation_lang, darija_mode
            )
            self._send_json(
                HTTPStatus.OK,
                {
                    "reply": greeting,
                    "targetLang": target_lang,
                    "provider": "pedagogy-engine",
                },
            )
            return

        if path == "/api/tutor/exercise":
            body = self._read_json_body()
            target_lang = str(body.get("targetLang", "en") or "en").strip()
            user_level = str(body.get("userLevel", "A1") or "A1").strip()
            ex_type = str(body.get("exerciseType", "auto") or "auto").strip()
            weak = (
                body.get("weakConcepts")
                if isinstance(body.get("weakConcepts"), list)
                else []
            )
            topic = str(body.get("topic", "daily_life") or "daily_life").strip()
            exp_lang = str(body.get("explanationLang", "fr") or "fr").strip()

            prompt = (
                f"Generate 1 personalized {ex_type} language exercise in {target_lang} for CEFR level {user_level}, "
                f"topic '{topic}', targeting weaknesses: {weak}. Return strictly JSON with keys: "
                "type, concept, level, question, options (array, empty if not MCQ), answer, hint, explanation (in "
                f"{exp_lang}), example."
            )
            llm_ex = _call_llm_json(
                "You are an expert language exercise generator. Output valid JSON only.",
                prompt,
                min(get_timeout(), 12.0),
            )
            if llm_ex and llm_ex.get("question") and llm_ex.get("answer"):
                llm_ex.setdefault("id", f"ex_{target_lang}_llm")
                llm_ex["targetLang"] = target_lang
                llm_ex.setdefault("options", [])
                self._send_json(
                    HTTPStatus.OK, {"exercise": llm_ex, "provider": resolve_provider()}
                )
                return

            ex = generate_exercise(target_lang, user_level, ex_type, weak, topic)
            self._send_json(
                HTTPStatus.OK, {"exercise": ex, "provider": "smart-fallback"}
            )
            return

        if path == "/api/tutor/evaluate-exercise":
            body = self._read_json_body()
            exercise = (
                body.get("exercise") if isinstance(body.get("exercise"), dict) else {}
            )
            user_answer = str(body.get("userAnswer", "") or "").strip()
            exp_lang = str(body.get("explanationLang", "fr") or "fr").strip()
            result = evaluate_exercise_answer(exercise, user_answer, exp_lang)
            self._send_json(HTTPStatus.OK, result)
            return

        if path == "/api/tutor/reading":
            body = self._read_json_body()
            target_lang = str(body.get("targetLang", "en") or "en").strip()
            user_level = str(body.get("userLevel", "A1") or "A1").strip()
            topic = str(body.get("topic", "daily_life") or "daily_life").strip()
            exp_lang = str(body.get("explanationLang", "fr") or "fr").strip()

            prompt = (
                f"Generate a reading comprehension exercise in {target_lang} for CEFR level {user_level} on topic '{topic}'. "
                f"Return strictly JSON with keys: title, passage, vocabulary (array of {{word, definition, example, translation in {exp_lang}}}), "
                "mcqQuestions (array of {question, options, answer, explanation}), openQuestions (array of {question, sampleAnswer})."
            )
            llm_read = _call_llm_json(
                "You are an expert language teacher. Output valid JSON only.",
                prompt,
                min(get_timeout(), 14.0),
            )
            if llm_read and llm_read.get("passage") and llm_read.get("mcqQuestions"):
                self._send_json(
                    HTTPStatus.OK, {"reading": llm_read, "provider": resolve_provider()}
                )
                return

            reading = generate_reading_content(target_lang, user_level, topic)
            self._send_json(
                HTTPStatus.OK, {"reading": reading, "provider": "smart-fallback"}
            )
            return

        if path == "/api/tutor/writing":
            body = self._read_json_body()
            text = str(body.get("text", "") or "").strip()
            if not text:
                self._send_json(
                    HTTPStatus.BAD_REQUEST,
                    {"error": "EMPTY_TEXT", "message": "Text cannot be empty."},
                )
                return
            writing_type = str(
                body.get("writingType", "paragraph") or "paragraph"
            ).strip()
            target_lang = str(body.get("targetLang", "en") or "en").strip()
            user_level = str(body.get("userLevel", "A1") or "A1").strip()
            exp_lang = str(body.get("explanationLang", "fr") or "fr").strip()

            prompt = (
                f"Evaluate this {writing_type} written in {target_lang} by a {user_level} student. "
                f"Return strictly JSON with keys: originalText, correctedText, errors (array of {{issue, explanation in {exp_lang}}}), "
                f"suggestions (array in {exp_lang}), improvedVersion, scores ({{grammar, vocabulary, coherence, overall}} 0-100).\n\nText:\n{text}"
            )
            llm_eval = _call_llm_json(
                "You are an expert writing tutor. Output valid JSON only.",
                prompt,
                min(get_timeout(), 14.0),
            )
            if llm_eval and llm_eval.get("correctedText"):
                self._send_json(
                    HTTPStatus.OK,
                    {"evaluation": llm_eval, "provider": resolve_provider()},
                )
                return

            evaluation = evaluate_writing_text(
                text, writing_type, target_lang, user_level, exp_lang
            )
            self._send_json(
                HTTPStatus.OK, {"evaluation": evaluation, "provider": "smart-fallback"}
            )
            return

        if path == "/api/tutor/roleplay-report":
            body = self._read_json_body()
            scenario = str(body.get("scenario", "restaurant") or "restaurant").strip()
            target_lang = str(body.get("targetLang", "en") or "en").strip()
            user_level = str(body.get("userLevel", "A1") or "A1").strip()
            history = sanitize_history(body.get("history", []))
            report = generate_roleplay_report_data(
                scenario, history, target_lang, user_level
            )
            self._send_json(HTTPStatus.OK, {"report": report})
            return

        if path == "/api/certificates/evaluate":
            body = self._read_json_body()
            host_hdr = self.headers.get("Host", "localhost:3000")
            body.setdefault("verifyBaseUrl", f"http://{host_hdr}")
            res = cert_service.evaluate_and_issue(body)
            self._send_json(HTTPStatus.OK, res)
            return

        if path == "/api/notifications/read":
            body = self._read_json_body()
            student_id = str(body.get("studentId", "") or "").strip()
            if student_id:
                cert_service.mark_notifications_read(student_id)
            self._send_json(HTTPStatus.OK, {"ok": True})
            return

        if path == "/api/admin/certificates/settings":
            body = self._read_json_body()
            updated = cert_service.update_settings(body)
            self._send_json(HTTPStatus.OK, {"ok": True, "settings": updated})
            return

        if path == "/api/admin/certificates/revoke":
            body = self._read_json_body()
            uid = str(body.get("uid", "") or "").strip()
            status = str(body.get("status", "revoked") or "revoked").strip()
            reason = str(body.get("reason", "") or "").strip()
            cert = cert_service.admin_set_certificate_status(
                uid, status=status, reason=reason
            )
            if not cert:
                self._send_json(
                    HTTPStatus.NOT_FOUND, {"error": "CERTIFICATE_NOT_FOUND"}
                )
                return
            self._send_json(HTTPStatus.OK, {"ok": True, "certificate": cert})
            return

        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Not found"})

    def log_message(self, format, *args):
        sys.stderr.write(f"[LinguaAI] {self.address_string()} - {format % args}\n")


def main():
    port = int(os.environ.get("PORT", "8080"))
    server = ThreadingHTTPServer(("0.0.0.0", port), LinguaRequestHandler)
    print(
        f"LinguaAI Server listening on http://localhost:{port} (provider: {resolve_provider()})"
    )
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
