#!/usr/bin/env python3
"""
LinguaAI — Certificate Service (cert_service.py)
SQLite persistence, condition evaluation, real QR code encoder,
A4 landscape PDF generator, notifications, and admin controls.
"""

import math
import os
import sqlite3
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

from PIL import Image, ImageDraw, ImageFont

BASE_DIR = Path(__file__).resolve().parent
# On Azure, LINGUAAI_DATA_DIR points to persistent storage kept between deployments.
DATA_DIR = Path(os.environ.get("LINGUAAI_DATA_DIR", str(BASE_DIR)))
DB_PATH = DATA_DIR / "linguaai.db"
PDF_DIR = DATA_DIR / "certificates_pdf"
PDF_DIR.mkdir(parents=True, exist_ok=True)

CERT_LANGUAGES = {"fr", "en", "ar", "es", "it", "pt"}

LANG_LABELS = {
    "fr": {
        "fr": "Français",
        "en": "French",
        "es": "Francés",
        "it": "Francese",
        "pt": "Francês",
        "ar": "الفرنسية",
    },
    "en": {
        "fr": "Anglais",
        "en": "English",
        "es": "Inglés",
        "it": "Inglese",
        "pt": "Inglês",
        "ar": "الإنجليزية",
    },
    "ar": {
        "fr": "Arabe",
        "en": "Arabic",
        "es": "Árabe",
        "it": "Arabo",
        "pt": "Árabe",
        "ar": "العربية",
    },
    "es": {
        "fr": "Espagnol",
        "en": "Spanish",
        "es": "Español",
        "it": "Spagnolo",
        "pt": "Espanhol",
        "ar": "الإسبانية",
    },
    "it": {
        "fr": "Italien",
        "en": "Italian",
        "es": "Italiano",
        "it": "Italiano",
        "pt": "Italiano",
        "ar": "الإيطالية",
    },
    "pt": {
        "fr": "Portugais",
        "en": "Portuguese",
        "es": "Portugués",
        "it": "Portoghese",
        "pt": "Português",
        "ar": "البرتغالية",
    },
}

CERT_TEXTS = {
    "fr": {
        "title": "CERTIFICAT DE RÉUSSITE",
        "awarded_to": "Ce certificat est décerné à",
        "for_completing": "Pour avoir terminé avec succès sa formation personnalisée en",
        "at_level": "au niveau",
        "duration": "Durée d'apprentissage",
        "days": "jours actifs",
        "final_score": "Note finale",
        "progress": "Progression",
        "issued_at": "Date d'obtention",
        "cert_no": "Numéro du certificat",
        "signature": "Signature numérique",
        "platform_dir": "Direction Pédagogique LinguaAI",
        "verify_qr": "Scanner pour vérifier",
    },
    "en": {
        "title": "CERTIFICATE OF ACHIEVEMENT",
        "awarded_to": "This certificate is proudly presented to",
        "for_completing": "For successfully completing the personalized training in",
        "at_level": "at level",
        "duration": "Learning duration",
        "days": "active days",
        "final_score": "Final score",
        "progress": "Progress",
        "issued_at": "Date of issue",
        "cert_no": "Certificate ID",
        "signature": "Digital signature",
        "platform_dir": "LinguaAI Academic Board",
        "verify_qr": "Scan to verify",
    },
    "es": {
        "title": "CERTIFICADO DE LOGRO",
        "awarded_to": "Se otorga el presente certificado a",
        "for_completing": "Por haber completado con éxito su formación personalizada en",
        "at_level": "en el nivel",
        "duration": "Duración de aprendizaje",
        "days": "días activos",
        "final_score": "Nota final",
        "progress": "Progreso",
        "issued_at": "Fecha de emisión",
        "cert_no": "Número de certificado",
        "signature": "Firma digital",
        "platform_dir": "Dirección Académica LinguaAI",
        "verify_qr": "Escanear para verificar",
    },
    "it": {
        "title": "CERTIFICATO DI COMPLETAMENTO",
        "awarded_to": "Questo certificato è conferito a",
        "for_completing": "Per aver completato con successo il percorso personalizzato in",
        "at_level": "al livello",
        "duration": "Durata di apprendimento",
        "days": "giorni attivi",
        "final_score": "Punteggio finale",
        "progress": "Avanzamento",
        "issued_at": "Data di rilascio",
        "cert_no": "Numero certificato",
        "signature": "Firma digitale",
        "platform_dir": "Direzione Accademica LinguaAI",
        "verify_qr": "Scansiona per verificare",
    },
    "pt": {
        "title": "CERTIFICADO DE CONCLUSÃO",
        "awarded_to": "Este certificado é concedido a",
        "for_completing": "Por concluir com êxito a sua formação personalizada em",
        "at_level": "no nível",
        "duration": "Duração de aprendizagem",
        "days": "dias ativos",
        "final_score": "Nota final",
        "progress": "Progresso",
        "issued_at": "Data de emissão",
        "cert_no": "Número do certificado",
        "signature": "Assinatura digital",
        "platform_dir": "Direção Académica LinguaAI",
        "verify_qr": "Digitalize para verificar",
    },
    "ar": {
        "title": "شهادة إتمام ونجاح",
        "awarded_to": "تُمنح هذه الشهادة إلى",
        "for_completing": "لإتمامه بنجاح البرنامج التدريبي المخصص في لغة",
        "at_level": "بالمستوى",
        "duration": "مدة التعلم",
        "days": "يوماً نشطاً",
        "final_score": "النتيجة النهائية",
        "progress": "نسبة التقدم",
        "issued_at": "تاريخ الإصدار",
        "cert_no": "رقم الشهادة",
        "signature": "التوقيع الرقمي",
        "platform_dir": "الإدارة الأكاديمية LinguaAI",
        "verify_qr": "امسح للتحقق",
    },
}


# ---------------------------------------------------------------------------
# Pure-Python QR Code Encoder (Byte Mode, ECC-L, Versions 1..6)
# Generates scannable ISO 18004 QR matrices with zero external dependencies.
# ---------------------------------------------------------------------------
_GF_EXP = [0] * 512
_GF_LOG = [0] * 256
_x = 1
for _i in range(255):
    _GF_EXP[_i] = _x
    _GF_LOG[_x] = _i
    _x <<= 1
    if _x & 0x100:
        _x ^= 0x11D
for _i in range(255, 512):
    _GF_EXP[_i] = _GF_EXP[_i - 255]


def _gf_mul(a: int, b: int) -> int:
    if a == 0 or b == 0:
        return 0
    return _GF_EXP[_GF_LOG[a] + _GF_LOG[b]]


def _rs_gen_poly(degree: int) -> List[int]:
    poly = [1]
    for i in range(degree):
        next_poly = [0] * (len(poly) + 1)
        g = _GF_EXP[i]
        for j, c in enumerate(poly):
            next_poly[j] ^= c
            next_poly[j + 1] ^= _gf_mul(c, g)
        poly = next_poly
    return poly


def _rs_encode(data: List[int], ec_count: int) -> List[int]:
    gen = _rs_gen_poly(ec_count)
    res = list(data) + [0] * ec_count
    for i in range(len(data)):
        coef = res[i]
        if coef != 0:
            for j in range(1, len(gen)):
                res[i + j] ^= _gf_mul(gen[j], coef)
    return res[len(data) :]


# (version, total_data_codewords, ec_codewords_per_block, alignment_centers)
_QR_SPECS = [
    (1, 19, 7, []),
    (2, 34, 10, [6, 18]),
    (3, 55, 15, [6, 22]),
    (4, 80, 20, [6, 26]),
    (5, 108, 26, [6, 30]),
    (6, 136, 18, [6, 34]),  # Note: v6 uses 2 blocks of 68 data + 18 ec
]


def _bch_format(data: int) -> int:
    d = data << 10
    g = 0b10100110111
    for i in range(4, -1, -1):
        if d & (1 << (i + 10)):
            d ^= g << i
    return ((data << 10) | d) ^ 0b101010000010010


def encode_qr_matrix(text: str) -> List[List[int]]:
    raw = text.encode("utf-8")
    # Pick smallest version (1..5 single block for simplicity & rock-solid reliability)
    spec = None
    for s in _QR_SPECS[:5]:
        # 4 bits mode + 8 bits len + 8*len + 4 bits terminator
        needed_bytes = math.ceil((12 + 8 * len(raw)) / 8)
        if needed_bytes <= s[1]:
            spec = s
            break
    if spec is None:
        raw = raw[:104]
        spec = _QR_SPECS[4]

    ver, data_cw, ec_cw, align = spec
    size = 17 + 4 * ver

    bits: List[int] = []

    def push_bits(val: int, length: int):
        for shift in range(length - 1, -1, -1):
            bits.append((val >> shift) & 1)

    push_bits(0b0100, 4)  # Byte mode
    push_bits(len(raw), 8)
    for b in raw:
        push_bits(b, 8)

    max_bits = data_cw * 8
    term_len = min(4, max_bits - len(bits))
    push_bits(0, term_len)
    while len(bits) % 8 != 0:
        bits.append(0)

    codewords = [
        int("".join(str(b) for b in bits[i : i + 8]), 2) for i in range(0, len(bits), 8)
    ]
    pad_bytes = [0xEC, 0x11]
    idx = 0
    while len(codewords) < data_cw:
        codewords.append(pad_bytes[idx % 2])
        idx += 1

    ec = _rs_encode(codewords, ec_cw)
    all_cw = codewords + ec
    stream: List[int] = []
    for cw in all_cw:
        for shift in range(7, -1, -1):
            stream.append((cw >> shift) & 1)

    mat = [[-1] * size for _ in range(size)]
    reserved = [[False] * size for _ in range(size)]

    def set_mod(r: int, c: int, val: int, res: bool = True):
        if 0 <= r < size and 0 <= c < size:
            mat[r][c] = val
            if res:
                reserved[r][c] = True

    def place_finder(r0: int, c0: int):
        for r in range(-1, 8):
            for c in range(-1, 8):
                rr, cc = r0 + r, c0 + c
                if 0 <= rr < size and 0 <= cc < size:
                    if r in (-1, 7) or c in (-1, 7):
                        set_mod(rr, cc, 0)
                    elif r in (0, 6) or c in (0, 6) or (2 <= r <= 4 and 2 <= c <= 4):
                        set_mod(rr, cc, 1)
                    else:
                        set_mod(rr, cc, 0)

    place_finder(0, 0)
    place_finder(0, size - 7)
    place_finder(size - 7, 0)

    # Timing patterns
    for i in range(8, size - 8):
        val = 1 if i % 2 == 0 else 0
        set_mod(6, i, val)
        set_mod(i, 6, val)

    # Alignment patterns
    for ar in align:
        for ac in align:
            if (
                (ar < 9 and ac < 9)
                or (ar < 9 and ac > size - 10)
                or (ar > size - 10 and ac < 9)
            ):
                continue
            for dr in range(-2, 3):
                for dc in range(-2, 3):
                    v = 1 if (max(abs(dr), abs(dc)) in (0, 2)) else 0
                    set_mod(ar + dr, ac + dc, v)

    # Dark module + reserve format areas
    set_mod(size - 8, 8, 1)
    for i in range(9):
        if i != 6:
            reserved[8][i] = True
            reserved[i][8] = True
    for i in range(8):
        reserved[8][size - 1 - i] = True
        reserved[size - 1 - i][8] = True

    # Place data bits (mask 0: (r + c) % 2 == 0)
    bit_idx = 0
    col = size - 1
    up = True
    while col > 0:
        if col == 6:
            col -= 1
        rows = range(size - 1, -1, -1) if up else range(size)
        for r in rows:
            for c in (col, col - 1):
                if not reserved[r][c]:
                    b = stream[bit_idx] if bit_idx < len(stream) else 0
                    bit_idx += 1
                    if (r + c) % 2 == 0:
                        b ^= 1
                    mat[r][c] = b
        col -= 2
        up = not up

    # Format info (ECC L = 01, Mask 0 = 000 => 0b01000 = 8)
    fmt = _bch_format(0b01000)
    for i in range(6):
        b = (fmt >> i) & 1
        mat[8][i] = b
        mat[size - 1 - i][8] = b
    mat[8][7] = (fmt >> 6) & 1
    mat[size - 7][8] = (fmt >> 6) & 1
    mat[8][8] = (fmt >> 7) & 1
    mat[8][size - 8] = (fmt >> 7) & 1
    mat[7][8] = (fmt >> 8) & 1
    mat[8][size - 7] = (fmt >> 8) & 1
    for i in range(9, 15):
        b = (fmt >> i) & 1
        mat[14 - i][8] = b
        mat[8][size - 15 + i] = b

    return mat


# ---------------------------------------------------------------------------
# SQLite Database Layer
# ---------------------------------------------------------------------------
def get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with get_conn() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS certificates (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                certificate_uid TEXT UNIQUE NOT NULL,
                student_id TEXT NOT NULL,
                first_name TEXT NOT NULL,
                last_name TEXT NOT NULL,
                language TEXT NOT NULL,
                level TEXT NOT NULL,
                active_days INTEGER NOT NULL,
                lessons_completed INTEGER NOT NULL,
                exercises_completed INTEGER NOT NULL,
                final_score REAL NOT NULL,
                progress_percent REAL NOT NULL,
                issued_at TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'valid',
                revoked_reason TEXT DEFAULT '',
                pdf_path TEXT NOT NULL,
                UNIQUE(student_id, language, level)
            )
            """)
        conn.execute("""
            CREATE TABLE IF NOT EXISTS certificate_settings (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                min_active_days INTEGER NOT NULL DEFAULT 15,
                min_progress_percent REAL NOT NULL DEFAULT 100,
                min_final_score REAL NOT NULL DEFAULT 70,
                require_all_lessons INTEGER NOT NULL DEFAULT 1,
                min_exercises INTEGER NOT NULL DEFAULT 3,
                updated_at TEXT NOT NULL
            )
            """)
        conn.execute("""
            CREATE TABLE IF NOT EXISTS notifications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id TEXT NOT NULL,
                title TEXT NOT NULL,
                message TEXT NOT NULL,
                certificate_uid TEXT DEFAULT '',
                is_read INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL
            )
            """)
        now_iso = datetime.now(timezone.utc).isoformat()
        conn.execute(
            """
            INSERT OR IGNORE INTO certificate_settings
                (id, min_active_days, min_progress_percent, min_final_score, require_all_lessons, min_exercises, updated_at)
            VALUES (1, 15, 100, 70, 1, 3, ?)
            """,
            (now_iso,),
        )
        conn.commit()


init_db()


def _row_to_dict(row: Optional[sqlite3.Row]) -> Optional[Dict[str, Any]]:
    if row is None:
        return None
    return dict(row)


def get_settings() -> Dict[str, Any]:
    with get_conn() as conn:
        row = conn.execute("SELECT * FROM certificate_settings WHERE id = 1").fetchone()
        return _row_to_dict(row) or {
            "id": 1,
            "min_active_days": 15,
            "min_progress_percent": 100.0,
            "min_final_score": 70.0,
            "require_all_lessons": 1,
            "min_exercises": 3,
        }


def update_settings(data: Dict[str, Any]) -> Dict[str, Any]:
    current = get_settings()
    min_days = max(1, int(data.get("min_active_days", current["min_active_days"])))
    min_prog = max(
        10.0,
        min(
            100.0,
            float(data.get("min_progress_percent", current["min_progress_percent"])),
        ),
    )
    min_score = max(
        10.0, min(100.0, float(data.get("min_final_score", current["min_final_score"])))
    )
    req_all = (
        1
        if bool(data.get("require_all_lessons", current["require_all_lessons"]))
        else 0
    )
    min_ex = max(0, int(data.get("min_exercises", current["min_exercises"])))
    now_iso = datetime.now(timezone.utc).isoformat()

    with get_conn() as conn:
        conn.execute(
            """
            UPDATE certificate_settings
            SET min_active_days = ?, min_progress_percent = ?, min_final_score = ?,
                require_all_lessons = ?, min_exercises = ?, updated_at = ?
            WHERE id = 1
            """,
            (min_days, min_prog, min_score, req_all, min_ex, now_iso),
        )
        conn.commit()
    return get_settings()


# ---------------------------------------------------------------------------
# Font Helper & A4 Landscape PDF Generator
# ---------------------------------------------------------------------------
def _load_font(
    size: int, bold: bool = False, italic: bool = False
) -> ImageFont.FreeTypeFont:
    candidates = []
    if os.name == "nt":
        win_fonts = Path(os.environ.get("WINDIR", "C:\\Windows")) / "Fonts"
        if bold and italic:
            candidates += [
                win_fonts / "georgiab.ttf",
                win_fonts / "timesbi.ttf",
                win_fonts / "arialbd.ttf",
            ]
        elif bold:
            candidates += [
                win_fonts / "georgiab.ttf",
                win_fonts / "arialbd.ttf",
                win_fonts / "calibrib.ttf",
            ]
        elif italic:
            candidates += [
                win_fonts / "georgiai.ttf",
                win_fonts / "timesi.ttf",
                win_fonts / "ariali.ttf",
            ]
        else:
            candidates += [
                win_fonts / "georgia.ttf",
                win_fonts / "arial.ttf",
                win_fonts / "calibri.ttf",
            ]
    else:
        candidates += [
            Path(
                "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
                if bold
                else "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
            ),
            Path(
                "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
                if bold
                else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
            ),
        ]
    for path in candidates:
        if path.is_file():
            try:
                return ImageFont.truetype(str(path), size=size)
            except Exception:
                continue
    return ImageFont.load_default()


def generate_certificate_pdf(
    cert: Dict[str, Any],
    display_lang: str = "fr",
    verify_base_url: str = "http://localhost:3000",
) -> str:
    """Render an A4 landscape (1754x1240 px @ 150 DPI) certificate and save as PDF."""
    lang_code = display_lang if display_lang in CERT_TEXTS else "fr"
    # Note: Pillow standard bitmap rendering lacks full Arabic shaping if libraqm isn't present,
    # so for PDF bitmap text we use clean Latin fallback if Arabic shaping isn't available, while HTML preview renders full RTL Arabic.
    pdf_text_lang = "en" if lang_code == "ar" else lang_code
    txt = CERT_TEXTS[pdf_text_lang]
    target_lang_name = LANG_LABELS.get(cert["language"], {}).get(
        pdf_text_lang, cert["language"].upper()
    )

    W, H = 1754, 1240  # A4 landscape at 150 DPI
    cream = (255, 252, 247)
    ribbon_bg = (232, 238, 244)
    beige_box = (243, 233, 220)
    navy = (27, 54, 93)
    gold = (201, 162, 77)
    peachy = (209, 120, 91)
    muted = (106, 123, 148)

    img = Image.new("RGB", (W, H), cream)
    draw = ImageDraw.Draw(img)

    # Outer navy border & inner gold border
    draw.rectangle([40, 40, W - 40, H - 40], outline=navy, width=6)
    draw.rectangle([58, 58, W - 58, H - 58], outline=gold, width=3)
    draw.rectangle([68, 68, W - 68, H - 68], outline=navy, width=1)

    # Corner gold ornaments
    for cx, cy in [(78, 78), (W - 78, 78), (78, H - 78), (W - 78, H - 78)]:
        draw.ellipse(
            [cx - 10, cy - 10, cx + 10, cy + 10], fill=gold, outline=navy, width=2
        )

    # Right Vertical Ribbon Banner (Coursera style)
    rib_x1, rib_x2 = 1210, 1620
    rib_y1, rib_y2 = 60, 770
    rib_tip_y = 875
    rib_mid_x = (rib_x1 + rib_x2) // 2
    draw.polygon(
        [
            (rib_x1, rib_y1),
            (rib_x2, rib_y1),
            (rib_x2, rib_y2),
            (rib_mid_x, rib_tip_y),
            (rib_x1, rib_y2),
        ],
        fill=ribbon_bg,
        outline=gold,
    )
    draw.line(
        [
            (rib_x1, rib_y1),
            (rib_x1, rib_y2),
            (rib_mid_x, rib_tip_y),
            (rib_x2, rib_y2),
            (rib_x2, rib_y1),
        ],
        fill=gold,
        width=3,
    )

    f_brand = _load_font(48, bold=True, italic=True)
    f_title = _load_font(30, bold=True)
    f_sub = _load_font(26, italic=True)
    f_name = _load_font(74, bold=True, italic=True)
    f_course = _load_font(42, bold=True)
    f_meta = _load_font(24)
    f_small = _load_font(20)

    # Left Column: Logo & Board
    lx = 130
    draw.text((lx, 125), "LinguaAI", font=f_brand, fill=navy)
    draw.line([lx + 240, 132, lx + 240, 178], fill=gold, width=3)
    draw.text((lx + 265, 140), txt["platform_dir"].upper(), font=f_small, fill=muted)

    # Issue date & Student Name
    issued_date = cert["issued_at"][:10]
    draw.text(
        (lx, 250), f"{txt['issued_at']} : {issued_date}", font=f_small, fill=muted
    )
    full_name = f"{cert['first_name']} {cert['last_name']}".strip()
    draw.text((lx, 305), full_name, font=f_name, fill=peachy)

    # Statement & Course + Achieved Level
    draw.text((lx, 420), txt["for_completing"], font=f_sub, fill=muted)
    draw.text(
        (lx, 470),
        f"{target_lang_name} — {txt['at_level']} {cert['level']}",
        font=f_course,
        fill=navy,
    )

    # Practice & Tests Summary Box
    draw.rectangle([lx, 575, 1140, 680], fill=beige_box, outline=gold, width=2)
    summary_1 = f"{cert['active_days']} {txt['days']}  ·  {cert['lessons_completed']} lecons  ·  {cert['exercises_completed']} exercices"
    summary_2 = f"{txt['final_score']} : {round(cert['final_score'])}%  ·  {txt['progress']} : {round(cert['progress_percent'])}%"
    draw.text((lx + 24, 594), summary_1, font=f_meta, fill=navy)
    draw.text((lx + 24, 634), summary_2, font=f_meta, fill=peachy)

    # Signature bottom-left
    sig_y = 920
    draw.text(
        (lx, sig_y),
        "LinguaAI",
        font=_load_font(38, bold=True, italic=True),
        fill=peachy,
    )
    draw.line([lx, sig_y + 52, lx + 340, sig_y + 52], fill=navy, width=2)
    draw.text(
        (lx, sig_y + 64),
        f"{txt['signature']} · {txt['platform_dir']}",
        font=f_small,
        fill=muted,
    )
    draw.text(
        (lx, sig_y + 102),
        f"{txt['cert_no']} : {cert['certificate_uid']}",
        font=f_small,
        fill=navy,
    )

    # Ribbon Title & Official Circular Seal
    title_words = txt["title"].split()
    mid_w = max(1, len(title_words) // 2)
    line1 = " ".join(title_words[:mid_w])
    line2 = " ".join(title_words[mid_w:])
    for idx_l, ln in enumerate([line1, line2]):
        if ln:
            bb = draw.textbbox((0, 0), ln, font=f_title)
            draw.text(
                (rib_mid_x - (bb[2] - bb[0]) // 2, 130 + idx_l * 44),
                ln,
                font=f_title,
                fill=navy,
            )

    seal_cx, seal_cy, seal_r = rib_mid_x, 540, 135
    draw.ellipse(
        [seal_cx - seal_r, seal_cy - seal_r, seal_cx + seal_r, seal_cy + seal_r],
        fill=cream,
        outline=navy,
        width=5,
    )
    draw.ellipse(
        [
            seal_cx - seal_r + 14,
            seal_cy - seal_r + 14,
            seal_cx + seal_r - 14,
            seal_cy + seal_r - 14,
        ],
        outline=gold,
        width=3,
    )

    top_seal = f"LINGUAAI · {cert['level']}"
    bb_ts = draw.textbbox((0, 0), top_seal, font=f_small)
    draw.text(
        (seal_cx - (bb_ts[2] - bb_ts[0]) // 2, seal_cy - 68),
        top_seal,
        font=f_small,
        fill=navy,
    )

    bb_br = draw.textbbox(
        (0, 0), "LinguaAI", font=_load_font(42, bold=True, italic=True)
    )
    draw.text(
        (seal_cx - (bb_br[2] - bb_br[0]) // 2, seal_cy - 24),
        "LinguaAI",
        font=_load_font(42, bold=True, italic=True),
        fill=peachy,
    )

    bot_seal = f"{round(cert['final_score'])}% · {cert['active_days']}J"
    bb_bs = draw.textbbox((0, 0), bot_seal, font=f_small)
    draw.text(
        (seal_cx - (bb_bs[2] - bb_bs[0]) // 2, seal_cy + 44),
        bot_seal,
        font=f_small,
        fill=muted,
    )

    # QR Code & Verification bottom-right
    verify_url = f"{verify_base_url.rstrip('/')}/#verify/id={cert['certificate_uid']}"
    qr_mat = encode_qr_matrix(verify_url)
    qr_n = len(qr_mat)
    cell = 5
    quiet = 2
    qr_box_size = (qr_n + quiet * 2) * cell
    qr_x0 = rib_mid_x - qr_box_size // 2
    qr_y0 = 920
    draw.rectangle(
        [qr_x0 - 8, qr_y0 - 8, qr_x0 + qr_box_size + 8, qr_y0 + qr_box_size + 8],
        fill=(255, 255, 255),
        outline=gold,
        width=2,
    )
    for r in range(qr_n):
        for c in range(qr_n):
            if qr_mat[r][c] == 1:
                px = qr_x0 + (c + quiet) * cell
                py = qr_y0 + (r + quiet) * cell
                draw.rectangle([px, py, px + cell - 1, py + cell - 1], fill=navy)
    bb_qr = draw.textbbox((0, 0), txt["verify_qr"], font=f_small)
    draw.text(
        (rib_mid_x - (bb_qr[2] - bb_qr[0]) // 2, qr_y0 + qr_box_size + 14),
        txt["verify_qr"],
        font=f_small,
        fill=muted,
    )

    pdf_filename = f"{cert['certificate_uid']}.pdf"
    pdf_path = PDF_DIR / pdf_filename
    img.save(str(pdf_path), "PDF", resolution=150.0)
    return f"certificates_pdf/{pdf_filename}"


# ---------------------------------------------------------------------------
# Evaluation, Issuance & Verification Logic
# ---------------------------------------------------------------------------
def evaluate_and_issue(payload: Dict[str, Any]) -> Dict[str, Any]:
    student_id = str(payload.get("studentId", "")).strip()
    first_name = str(payload.get("firstName", "")).strip() or "Étudiant"
    last_name = str(payload.get("lastName", "")).strip()
    language = str(payload.get("language", "")).strip().lower()
    level = str(payload.get("level", "A1")).strip().upper() or "A1"
    active_days = int(payload.get("activeDays", 0))
    lessons_completed = int(payload.get("lessonsCompleted", 0))
    total_lessons = max(1, int(payload.get("totalLessons", 1)))
    exercises_completed = int(payload.get("exercisesCompleted", 0))
    final_score = float(payload.get("finalScore", 0.0))
    progress_percent = float(payload.get("progressPercent", 0.0))
    display_lang = str(payload.get("displayLang", "fr")).strip().lower()
    verify_base_url = str(payload.get("verifyBaseUrl", "http://localhost:3000")).strip()

    if not student_id or language not in CERT_LANGUAGES:
        return {"eligible": False, "error": "INVALID_LANGUAGE_OR_STUDENT"}

    settings = get_settings()
    min_days = int(settings["min_active_days"])
    min_prog = float(settings["min_progress_percent"])
    min_score = float(settings["min_final_score"])
    req_all = bool(settings["require_all_lessons"])
    min_ex = int(settings["min_exercises"])

    days_ok = active_days >= min_days
    prog_ok = progress_percent >= min_prog
    score_ok = final_score >= min_score
    lessons_ok = (
        (lessons_completed >= total_lessons) if req_all else (lessons_completed >= 1)
    )
    exercises_ok = exercises_completed >= min_ex

    # Must validate BOTH time/progress AND skills (score + exercises + lessons)
    eligible = days_ok and prog_ok and score_ok and lessons_ok and exercises_ok

    criteria_status = {
        "activeDays": {"current": active_days, "required": min_days, "met": days_ok},
        "progressPercent": {
            "current": round(progress_percent, 1),
            "required": min_prog,
            "met": prog_ok,
        },
        "finalScore": {
            "current": round(final_score, 1),
            "required": min_score,
            "met": score_ok,
        },
        "lessonsCompleted": {
            "current": lessons_completed,
            "required": total_lessons if req_all else 1,
            "met": lessons_ok,
        },
        "exercisesCompleted": {
            "current": exercises_completed,
            "required": min_ex,
            "met": exercises_ok,
        },
    }

    with get_conn() as conn:
        existing = conn.execute(
            "SELECT * FROM certificates WHERE student_id = ? AND language = ? AND level = ?",
            (student_id, language, level),
        ).fetchone()

        if existing:
            cert_dict = _row_to_dict(existing)
            return {
                "eligible": eligible,
                "issuedNow": False,
                "alreadyIssued": True,
                "certificate": cert_dict,
                "criteriaStatus": criteria_status,
            }

        if not eligible:
            return {
                "eligible": False,
                "issuedNow": False,
                "alreadyIssued": False,
                "certificate": None,
                "criteriaStatus": criteria_status,
            }

        uid = f"LAI-{datetime.now(timezone.utc).year}-{language.upper()}-{level}-{uuid.uuid4().hex[:6].upper()}"
        issued_at = datetime.now(timezone.utc).isoformat()
        cert_data = {
            "certificate_uid": uid,
            "student_id": student_id,
            "first_name": first_name,
            "last_name": last_name,
            "language": language,
            "level": level,
            "active_days": active_days,
            "lessons_completed": lessons_completed,
            "exercises_completed": exercises_completed,
            "final_score": round(final_score, 1),
            "progress_percent": round(progress_percent, 1),
            "issued_at": issued_at,
            "status": "valid",
            "revoked_reason": "",
            "pdf_path": "",
        }
        pdf_rel_path = generate_certificate_pdf(
            cert_data, display_lang=display_lang, verify_base_url=verify_base_url
        )
        cert_data["pdf_path"] = pdf_rel_path

        conn.execute(
            """
            INSERT INTO certificates (
                certificate_uid, student_id, first_name, last_name, language, level,
                active_days, lessons_completed, exercises_completed, final_score,
                progress_percent, issued_at, status, revoked_reason, pdf_path
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                cert_data["certificate_uid"],
                cert_data["student_id"],
                cert_data["first_name"],
                cert_data["last_name"],
                cert_data["language"],
                cert_data["level"],
                cert_data["active_days"],
                cert_data["lessons_completed"],
                cert_data["exercises_completed"],
                cert_data["final_score"],
                cert_data["progress_percent"],
                cert_data["issued_at"],
                cert_data["status"],
                cert_data["revoked_reason"],
                cert_data["pdf_path"],
            ),
        )

        lang_fr = LANG_LABELS.get(language, {}).get("fr", language.upper())
        notif_title = "Nouveau certificat obtenu !"
        notif_msg = (
            f"Félicitations {first_name} ! Vous avez terminé votre formation en {lang_fr} "
            f"et obtenu le niveau {level}. Votre certificat est maintenant disponible."
        )
        conn.execute(
            """
            INSERT INTO notifications (student_id, title, message, certificate_uid, is_read, created_at)
            VALUES (?, ?, ?, ?, 0, ?)
            """,
            (student_id, notif_title, notif_msg, uid, issued_at),
        )
        conn.commit()

        saved_row = conn.execute(
            "SELECT * FROM certificates WHERE certificate_uid = ?", (uid,)
        ).fetchone()
        return {
            "eligible": True,
            "issuedNow": True,
            "alreadyIssued": False,
            "certificate": _row_to_dict(saved_row),
            "criteriaStatus": criteria_status,
            "notification": {
                "title": notif_title,
                "message": notif_msg,
                "certificate_uid": uid,
            },
        }


def list_student_certificates(student_id: str) -> List[Dict[str, Any]]:
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT * FROM certificates WHERE student_id = ? ORDER BY issued_at DESC",
            (student_id,),
        ).fetchall()
        return [_row_to_dict(r) for r in rows]


def verify_certificate(
    uid: str, verify_base_url: str = "http://localhost:3000"
) -> Dict[str, Any]:
    with get_conn() as conn:
        row = conn.execute(
            "SELECT * FROM certificates WHERE certificate_uid = ?",
            (uid.strip(),),
        ).fetchone()
        if not row:
            return {"found": False, "valid": False, "certificate": None}
        cert = _row_to_dict(row)
        verify_url = (
            f"{verify_base_url.rstrip('/')}/#verify/id={cert['certificate_uid']}"
        )
        return {
            "found": True,
            "valid": cert["status"] == "valid",
            "certificate": cert,
            "qrMatrix": encode_qr_matrix(verify_url),
        }


def get_pdf_file_path(
    uid: str, display_lang: str = "fr", verify_base_url: str = "http://localhost:3000"
) -> Optional[Path]:
    with get_conn() as conn:
        row = conn.execute(
            "SELECT * FROM certificates WHERE certificate_uid = ?", (uid.strip(),)
        ).fetchone()
        if not row:
            return None
        cert = _row_to_dict(row)
        # Always regenerate in requested display language to ensure multilingual PDF export
        rel = generate_certificate_pdf(
            cert, display_lang=display_lang, verify_base_url=verify_base_url
        )
        full_path = DATA_DIR / rel
        return full_path if full_path.is_file() else None


def list_notifications(student_id: str) -> List[Dict[str, Any]]:
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT * FROM notifications WHERE student_id = ? ORDER BY created_at DESC LIMIT 30",
            (student_id,),
        ).fetchall()
        return [_row_to_dict(r) for r in rows]


def mark_notifications_read(student_id: str) -> None:
    with get_conn() as conn:
        conn.execute(
            "UPDATE notifications SET is_read = 1 WHERE student_id = ?", (student_id,)
        )
        conn.commit()


def admin_list_certificates(
    search: str = "", language: str = "", level: str = "", status: str = ""
) -> Dict[str, Any]:
    query = "SELECT * FROM certificates WHERE 1=1"
    params: List[Any] = []
    if search:
        like = f"%{search.strip()}%"
        query += " AND (first_name LIKE ? OR last_name LIKE ? OR certificate_uid LIKE ? OR student_id LIKE ?)"
        params.extend([like, like, like, like])
    if language:
        query += " AND language = ?"
        params.append(language.strip().lower())
    if level:
        query += " AND level = ?"
        params.append(level.strip().upper())
    if status:
        query += " AND status = ?"
        params.append(status.strip().lower())
    query += " ORDER BY issued_at DESC"

    with get_conn() as conn:
        rows = conn.execute(query, params).fetchall()
        all_rows = conn.execute(
            "SELECT language, level, status FROM certificates"
        ).fetchall()

    by_lang: Dict[str, int] = {}
    by_level: Dict[str, int] = {}
    valid_count = 0
    revoked_count = 0
    for r in all_rows:
        by_lang[r["language"]] = by_lang.get(r["language"], 0) + 1
        by_level[r["level"]] = by_level.get(r["level"], 0) + 1
        if r["status"] == "valid":
            valid_count += 1
        else:
            revoked_count += 1

    return {
        "certificates": [_row_to_dict(r) for r in rows],
        "stats": {
            "total": len(all_rows),
            "valid": valid_count,
            "revoked": revoked_count,
            "byLanguage": by_lang,
            "byLevel": by_level,
        },
    }


def admin_set_certificate_status(
    uid: str, status: str, reason: str = ""
) -> Optional[Dict[str, Any]]:
    new_status = "revoked" if status == "revoked" else "valid"
    with get_conn() as conn:
        conn.execute(
            "UPDATE certificates SET status = ?, revoked_reason = ? WHERE certificate_uid = ?",
            (new_status, reason.strip(), uid.strip()),
        )
        conn.commit()
        row = conn.execute(
            "SELECT * FROM certificates WHERE certificate_uid = ?", (uid.strip(),)
        ).fetchone()
        return _row_to_dict(row)
